# ⚡ Anime Tutor AI

> **Learn Like a Protagonist.**
> Turn boring topics into epic anime sagas, defeat bosses with knowledge, and level up your stats.

## 🌟 Overview

**Anime Tutor AI** is a gamified learning platform that transforms educational content into an immersive RPG experience. Instead of reading textbooks, you:
1.  **Summon a Mentor**: Choose from unique anime characters (Sensei Aiko, Blaze, Mizu, Shiro).
2.  **Enter the Story**: Concepts are explained through generated anime narrative arcs.
3.  **Battle Bosses**: Test your knowledge in "Boss Battles" (quizzes) to defeat enemies.
4.  **Level Up**: Earn XP, track your stats (Intellect, Focus, Defense), and rank up on your Dashboard.

## ✨ Key Features

-   **🎭 Immersive Story Mode**: AI-generated visual novels that explain any topic (Physics, History, Coding, etc.).
-   **⚔️ Boss Battle Arena**: Turn-based RPG quiz interface with health bars, attack animations, and dynamic backgrounds.
-   **📊 Character Dashboard**: Track your progress, view your avatar, and manage your "Sorcerer" rank.
-   **🎙️ Voice & Chat**: Real-time voice synthesis (Deepgram/EdgeTTS) and interactive chat with mentors (Cerebras Llama 3).
-   **🎨 God-Tier UI**: Fully responsive, dark-mode aesthetic with neon gradients, glassmorphism, and smooth Framer Motion animations.

## 🛠️ Tech Stack

### Frontend
-   **Framework**: Next.js 14 (App Router)
-   **Styling**: Tailwind CSS, Lucide React
-   **Animations**: Framer Motion
-   **State**: LocalStorage (No database required for demo)

### Backend
-   **API**: FastAPI (Python)
-   **AI Models**:
    -   **Logic/Story**: Google Gemini 2.0 Flash
    -   **Chat**: Cerebras (Llama 3.3)
    -   **Visuals**: Pollinations AI (Flux Model)
    -   **Voice**: Deepgram Aura / EdgeTTS

## 🚀 Getting Started

### Prerequisites
-   Node.js 18+
-   Python 3.10+
-   API Keys for: Google Gemini, Cerebras (Optional), Deepgram (Optional)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# Mac/Linux
# source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in the `backend` folder:
```env
GEMINI_API_KEY=your_key_here
CEREBRAS_API_KEY=your_key_here
DEEPGRAM_API_KEY=your_key_here
```

Run the server:
```bash
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to start your adventure!

## 📸 Screenshots

| Landing Page | Story Mode |
|:---:|:---:|
| ![alt text](image.png) | ![alt text](image-1.png) |

| Boss Battle | Dashboard |
|:---:|:---:|
| ![alt text](image-2.png) | ![alt text](image-3.png) |

