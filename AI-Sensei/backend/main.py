from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
from dotenv import load_dotenv
import google.generativeai as genai
from google.generativeai.types import HarmCategory, HarmBlockThreshold
from pydantic import BaseModel
from typing import List, Optional, Dict
import json
import uuid
from cerebras.cloud.sdk import Cerebras
from deepgram import DeepgramClient
import edge_tts

load_dotenv()

app = FastAPI(title="Anime AI Tutor API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 1. THE BRAIN (Gemini 2.0 Flash) ---
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    # Safety: BLOCK_NONE for anime battles
    safety_settings = {
        HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
        HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
    }
    model = genai.GenerativeModel('gemini-2.0-flash', safety_settings=safety_settings)
else:
    print("Warning: GEMINI_API_KEY not found")
    model = None

# --- 2. THE SOUL (Cerebras Llama 3.3) ---
CEREBRAS_API_KEY = os.getenv("CEREBRAS_API_KEY")
cerebras_client = Cerebras(api_key=CEREBRAS_API_KEY) if CEREBRAS_API_KEY else None

# --- 4. THE VOICE (Deepgram) ---
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY")
deepgram_client = DeepgramClient(api_key=DEEPGRAM_API_KEY) if DEEPGRAM_API_KEY else None

# Ensure audio directory exists
AUDIO_DIR = "audio_cache"
os.makedirs(AUDIO_DIR, exist_ok=True)

# --- Models ---
class StoryRequest(BaseModel):
    topic: str
    mentor_style: str = "Energetic"
    mentor_name: str = "Sensei Aiko"

class StoryResponse(BaseModel):
    story: str
    character_name: str
    dialogue: str
    audio_url: str = ""
    image_url: str = ""
    image_prompt: str = ""
    boss_name: str = ""
    boss_image_prompt: str = ""
    boss_background_prompt: str = ""

class QuizRequest(BaseModel):
    topic: str

class Question(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_answer: int

class QuizResponse(BaseModel):
    boss_name: str
    boss_image_url: str = ""
    boss_image_prompt: str = ""
    questions: List[Question]

class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]] # [{"role": "user", "content": "..."}]
    character_style: str

class ChatResponse(BaseModel):
    reply: str

class SpeakRequest(BaseModel):
    text: str
    voice: str

# Voice Mapping (Deepgram Aura)
VOICE_MAP = {
    "Sensei Aiko": "aura-asteria-en",
    "Blaze": "aura-orion-en",
    "Mizu": "aura-luna-en", # Soft/Shy
    "Shiro": "aura-luna-en"  # Mascot (Frontend should speed up)
}

@app.get("/")
def read_root():
    return {"message": "Anime AI Tutor API (God Tier) is running!"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

# --- Endpoints ---

@app.post("/generate_story", response_model=StoryResponse)
async def generate_story(request: StoryRequest):
    if not model:
        raise HTTPException(status_code=500, detail="Gemini API not configured")

    # 1. Logic (Gemini 2.0)
    prompt = f"""
    You are {request.mentor_name}, an anime character acting as a tutor.
    Topic: {request.topic}
    Mentor Style: {request.mentor_style}
    
    Create a short, engaging anime story arc to explain this topic.
    Also provide a specific dialogue line where you explain the core concept.
    
    Additionally, design a "Boss Battle" concept for this topic.
    
    Return the response in JSON format with the following keys:
    - character_name: Must be "{request.mentor_name}"
    - story: The narrative description (max 150 words). Describe magical explosions and energy beams if relevant.
    - dialogue: The direct speech explanation (max 50 words)
    - image_prompt: A concise, technical prompt for Flux AI. Focus on key visual elements: Subject, Action, Environment, Lighting. Use comma-separated tags. Example: "Anime style, Sensei Aiko teaching, glowing holograms, futuristic classroom, cinematic lighting".
    - boss_name: Name of the boss related to the topic.
    - boss_image_prompt: A concise, technical prompt for Flux AI for the boss. Example: "Anime boss, Quantum Dragon, mathematical symbols, dark void background, glowing blue eyes, masterpiece".
    - boss_background_prompt: A concise prompt for the battle arena background. Example: "Anime battle arena, digital void, floating platforms, neon grid, dark atmosphere".
    """

    try:
        # Force JSON mode
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        data = json.loads(response.text)

        # Handle potential list response from Gemini
        if isinstance(data, list):
            data = data[0] if data else {}

        character_name = data.get("character_name", request.mentor_name)
        dialogue = data.get("dialogue", "")
        story_text = data.get("story", "")
        image_prompt_text = data.get("image_prompt", f"Anime style, {character_name}, action scene, vibrant colors")
        boss_name = data.get("boss_name", "Unknown Boss")
        boss_image_prompt = data.get("boss_image_prompt", "")
        boss_background_prompt = data.get("boss_background_prompt", "")

        # 2. Visuals (Pollinations Flux)
        # Sanitize prompt for safety
        safe_prompt = image_prompt_text.replace("kill", "defeat").replace("blood", "energy").replace("death", "loss")
        # Construct URL directly (No JSON parsing!)
        image_url = f"https://image.pollinations.ai/prompt/{safe_prompt}?model=flux"

        # 3. Voice (Deepgram)
        audio_url = ""
        if deepgram_client:
            voice = VOICE_MAP.get(character_name, "aura-asteria-en")
            filename = f"{uuid.uuid4()}.wav" # Deepgram outputs wav/mp3
            filepath = os.path.join(AUDIO_DIR, filename)

            # Deepgram sync call (fast enough usually)
            # Using the Fern-generated SDK structure: client.speak.v1.audio.generate
            response = deepgram_client.speak.v1.audio.generate(
                text=dialogue,
                model=voice
            )

            with open(filepath, "wb") as f:
                for chunk in response:
                    f.write(chunk)

            # HARDCODE RENDER URL FOR DEPLOYMENT
            BASE_URL = "https://ai-sensei-1x3o.onrender.com"
            audio_url = f"{BASE_URL}/audio/{filename}"

        return StoryResponse(
            story=story_text,
            character_name=character_name,
            dialogue=dialogue,
            audio_url=audio_url,
            image_url=image_url,
            image_prompt=image_prompt_text,
            boss_name=boss_name,
            boss_image_prompt=boss_image_prompt,
            boss_background_prompt=boss_background_prompt
        )

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@app.post("/generate_quiz", response_model=QuizResponse)
async def generate_quiz(request: QuizRequest):
    if not model:
        raise HTTPException(status_code=500, detail="Gemini API not configured")

    prompt = f"""
    Create a "Boss Battle" quiz for the topic: {request.topic}.
    The boss should be related to the topic.
    Provide 3 multiple choice questions.
    
    Return the response in JSON format with the following keys:
    - boss_name: Name of the boss
    - questions: List of objects {{"id": int, "question": str, "options": [str], "correct_answer": int}}
    """

    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        data = json.loads(response.text)

        # Handle potential list response from Gemini
        if isinstance(data, list):
            data = data[0] if data else {}

        # Boss Image is now handled in generate_story, but we keep the field for compatibility
        # or fallback if needed. For now, we can return empty or a default if not provided.
        # The frontend will prioritize the one from generate_story.

        boss_name = data.get("boss_name", "Unknown Boss")

        # We don't generate the image here anymore to save time/tokens
        # unless we want a fallback. Let's assume frontend has it.

        return QuizResponse(
            boss_name=boss_name,
            boss_image_url="", # Frontend uses the one from story
            boss_image_prompt="",
            questions=data.get("questions", [])
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz generation failed: {str(e)}")

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    if not cerebras_client:
        raise HTTPException(status_code=500, detail="Cerebras API not configured")

    # Slice history to last 10 turns to avoid crash
    trimmed_history = request.history[-10:]

    # Add system prompt
    messages = [
        {"role": "system", "content": f"You are {request.character_style}. Your goal is to help the user learn about the topic they are studying. Stay in character. Be helpful, encouraging, and concise. If the user asks about something unrelated, gently guide them back to learning or answer briefly in character."}
    ] + trimmed_history + [{"role": "user", "content": request.message}]

    try:
        completion = cerebras_client.chat.completions.create(
            messages=messages,
            model="llama-3.3-70b",
            max_tokens=150
        )
        reply = completion.choices[0].message.content
        return ChatResponse(reply=reply)
    except Exception as e:
        print(f"Cerebras Error: {e}")
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

@app.post("/speak", response_model=StoryResponse) # Reusing StoryResponse for simplicity or create new
async def speak(request: SpeakRequest):
    if not deepgram_client:
        raise HTTPException(status_code=500, detail="Deepgram API not configured")

    try:
        filename = f"{uuid.uuid4()}.wav"
        filepath = os.path.join(AUDIO_DIR, filename)

        response = deepgram_client.speak.v1.audio.generate(
            text=request.text,
            model=request.voice
        )

        with open(filepath, "wb") as f:
            for chunk in response:
                f.write(chunk)

        BASE_URL = "https://ai-sensei-1x3o.onrender.com"
        return StoryResponse(story="", character_name="", dialogue=request.text,
                             audio_url=f"{BASE_URL}/audio/{filename}")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS failed: {str(e)}")

@app.post("/speak_free", response_model=StoryResponse)
async def speak_free(request: SpeakRequest):
    """Uses EdgeTTS (Free) instead of Deepgram"""
    try:
        filename = f"{uuid.uuid4()}.mp3"
        filepath = os.path.join(AUDIO_DIR, filename)

        # Map voices to EdgeTTS
        EDGE_VOICE_MAP = {
            "Sensei Aiko": "en-US-AriaNeural",
            "Blaze": "en-US-GuyNeural",
            "Mizu": "en-US-JennyNeural",
            "Shiro": "en-US-RogerNeural"
        }
        voice = EDGE_VOICE_MAP.get(request.voice, "en-US-AriaNeural")

        communicate = edge_tts.Communicate(request.text, voice)
        await communicate.save(filepath)

        BASE_URL = "https://ai-sensei-1x3o.onrender.com"
        return StoryResponse(story="", character_name="", dialogue=request.text,
                             audio_url=f"{BASE_URL}/audio/{filename}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"EdgeTTS failed: {str(e)}")

@app.get("/audio/{filename}")
async def get_audio(filename: str):
    filepath = os.path.join(AUDIO_DIR, filename)
    if os.path.exists(filepath):
        return FileResponse(filepath)
    raise HTTPException(status_code=404, detail="Audio not found")

