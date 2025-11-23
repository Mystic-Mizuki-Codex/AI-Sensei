'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Zap, Trophy, BookOpen, Sword, User } from 'lucide-react';
import VisualNovelLayout from '@/components/VisualNovelLayout';
import ArenaLayout from '@/components/ArenaLayout';
import ChatOverlay from '@/components/ChatOverlay';

// Types
interface StoryData {
  story: string;
  character_name: string;
  dialogue: string;
  audio_url?: string;
  image_url?: string;
  boss_name?: string;
  boss_image_prompt?: string;
  boss_background_prompt?: string;
}

interface QuizData {
  boss_name: string;
  boss_image_url?: string;
  questions: any[];
}

const MENTORS = [
  { name: "Sensei Aiko", style: "Calm", color: "from-blue-500 to-cyan-400", desc: "Wise & Patient", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Aiko" },
  { name: "Blaze", style: "Energetic", color: "from-red-500 to-orange-500", desc: "Fiery & Intense", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Blaze" },
  { name: "Mizu", style: "Shy", color: "from-indigo-400 to-purple-400", desc: "Soft & Detailed", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Mizu" },
  { name: "Shiro", style: "Funny", color: "from-yellow-400 to-green-400", desc: "Joking & Smart", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Shiro" },
];

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState<'landing' | 'loading_story' | 'story' | 'loading_battle' | 'battle'>('landing');
  const [topic, setTopic] = useState('');
  const [selectedMentor, setSelectedMentor] = useState(MENTORS[1]); // Default Blaze
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [bossImageUrl, setBossImageUrl] = useState<string>("");
  const [arenaBgUrl, setArenaBgUrl] = useState<string>("");
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  // const API_URL = 'http://localhost:8000';
  const API_URL = 'https://ai-sensei-1x3o.onrender.com';
  // Load XP from LocalStorage on mount
  useEffect(() => {
    const savedXp = localStorage.getItem('anime_tutor_xp');
    const savedLevel = localStorage.getItem('anime_tutor_level');
    if (savedXp) setXp(parseInt(savedXp));
    if (savedLevel) setLevel(parseInt(savedLevel));
  }, []);

  // Save XP to LocalStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('anime_tutor_xp', xp.toString());
    localStorage.setItem('anime_tutor_level', level.toString());
  }, [xp, level]);

  const handleStart = async () => {
    if (!topic) return;
    setStep('loading_story');
    try {
      const res = await axios.post(`${API_URL}/generate_story`, { 
        topic,
        mentor_style: selectedMentor.style,
        mentor_name: selectedMentor.name
      });
      
      const data = res.data;
      setStoryData(data);
      setStep('story');

      // Helper to prefetch images so generation starts immediately
      const prefetchImage = (url: string) => {
        const img = new Image();
        img.src = url;
      };

      // Asynchronous Image Generation (Fire and Forget)
      // 1. Scene Image (for Story Mode)
      if (data.image_prompt) {
        const encodedPrompt = encodeURIComponent(data.image_prompt);
        const url = `https://pollinations.ai/p/${encodedPrompt}?width=1920&height=1080&seed=${Math.random()}&nologo=true`;
        setStoryData(prev => prev ? { ...prev, image_url: url } : null);
        prefetchImage(url);
      }

      // 2. Boss Image (for Arena)
      if (data.boss_image_prompt) {
        const encodedPrompt = encodeURIComponent(data.boss_image_prompt);
        const url = `https://pollinations.ai/p/${encodedPrompt}?width=800&height=800&seed=${Math.random()}&nologo=true`;
        setBossImageUrl(url);
        prefetchImage(url);
      }

      // 3. Arena Background (for Arena)
      if (data.arena_background_prompt) {
        const encodedPrompt = encodeURIComponent(data.arena_background_prompt);
        const url = `https://pollinations.ai/p/${encodedPrompt}?width=1920&height=1080&seed=${Math.random()}&nologo=true`;
        setArenaBgUrl(url);
        prefetchImage(url);
      }

    } catch (error) {
      console.error("Error generating story:", error);
      alert("Failed to summon the anime tutor. Check backend connection.");
      setStep('landing');
    }
  };

  const handleStoryComplete = async () => {
    setStep('loading_battle');
    try {
      const res = await axios.post(`${API_URL}/generate_quiz`, { topic });
      setQuizData(res.data);
      setStep('battle');
    } catch (error) {
      console.error("Error generating quiz:", error);
      alert("Failed to summon the boss.");
      setStep('story');
    }
  };

  const handleBattleComplete = (earnedXp: number) => {
    const newXp = xp + earnedXp;
    setXp(newXp);
    if (newXp >= level * 500) {
      setLevel(level + 1);
    }
    setStep('landing');
    setTopic('');
  };

  return (
    <main className="min-h-screen bg-[#0a0a1f] text-white overflow-hidden relative font-sans">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" />
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px]" />
      </div>

      {/* Header / HUD */}
      <header className="relative z-10 p-6 flex justify-between items-center border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Zap className="text-yellow-400 fill-yellow-400" />
          <h1 className="text-2xl font-black tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            ANIME TUTOR AI
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Level {level}</span>
            <div className="w-32 h-2 bg-gray-800 rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                style={{ width: `${(xp % 500) / 5}%` }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span className="font-bold font-mono">{xp} XP</span>
          </div>
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
          >
            <User className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className={`relative z-10 ${step === 'story' || step === 'battle' ? 'w-full h-screen' : 'container mx-auto px-4 py-12 flex flex-col items-center'}`}>
        <AnimatePresence mode="wait">
          
          {/* LANDING STATE */}
          {step === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-2xl text-center"
            >
              <h2 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
                LEARN LIKE A <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">
                  PROTAGONIST
                </span>
              </h2>
              <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto">
                Turn any boring topic into an epic anime saga. Master concepts, defeat bosses, and level up your knowledge.
              </p>

              {/* Mentor Selection */}
              <div className="mb-8">
                <p className="text-sm text-gray-400 mb-3 uppercase tracking-widest font-bold">Choose Your Mentor</p>
                <div className="flex justify-center gap-4 flex-wrap">
                  {MENTORS.map((mentor) => (
                    <button
                      key={mentor.name}
                      onClick={() => setSelectedMentor(mentor)}
                      className={`
                        relative p-4 rounded-xl border-2 transition-all w-32 flex flex-col items-center
                        ${selectedMentor.name === mentor.name 
                          ? 'border-white bg-white/10 scale-105 shadow-lg shadow-purple-500/20' 
                          : 'border-white/10 bg-black/20 hover:border-white/30 hover:bg-white/5'}
                      `}
                    >
                      <img 
                        src={mentor.avatar} 
                        alt={mentor.name}
                        className="w-16 h-16 rounded-full bg-white/10 mb-3"
                      />
                      <div className="font-bold text-sm">{mentor.name}</div>
                      <div className="text-xs text-gray-400">{mentor.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative group max-w-lg mx-auto">
                <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                <div className="relative flex items-center bg-black rounded-lg p-2">
                  <Search className="w-6 h-6 text-gray-400 ml-3" />
                  <input 
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="What do you want to learn? (e.g. Photosynthesis)"
                    className="w-full bg-transparent border-none focus:ring-0 text-white px-4 py-3 text-lg placeholder-gray-500 outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                  />
                  <button 
                    onClick={handleStart}
                    className="bg-white text-black px-6 py-3 rounded-md font-bold hover:bg-gray-200 transition-colors"
                  >
                    GO
                  </button>
                </div>
              </div>

              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                {[
                  { icon: BookOpen, title: "Story Mode", desc: "Learn concepts through narrative arcs" },
                  { icon: Sword, title: "Boss Battles", desc: "Test your skills in epic quizzes" },
                  { icon: Trophy, title: "Level Up", desc: "Gain XP and unlock achievements" }
                ].map((item, i) => (
                  <div key={i} className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/50 transition-colors">
                    <item.icon className="w-8 h-8 text-purple-400 mb-4" />
                    <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-400">{item.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* LOADING STATES */}
          {(step === 'loading_story' || step === 'loading_battle') && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[40vh]"
            >
              <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full animate-ping"></div>
                <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin"></div>
                <img 
                  src={selectedMentor.avatar} 
                  alt="Loading"
                  className="absolute inset-0 w-full h-full rounded-full opacity-50 animate-pulse"
                />
              </div>
              <h3 className="text-2xl font-bold animate-pulse">
                {step === 'loading_story' ? `Summoning ${selectedMentor.name}...` : 'Boss Approaching...'}
              </h3>
              <p className="text-gray-400 mt-2">Generating AI Content</p>
            </motion.div>
          )}

          {/* STORY MODE */}
          {step === 'story' && storyData && (
            <VisualNovelLayout 
              story={storyData.story}
              characterName={storyData.character_name}
              dialogue={storyData.dialogue}
              audioUrl={storyData.audio_url}
              avatarUrl={selectedMentor.avatar}
              imageUrl={storyData.image_url}
              onComplete={handleStoryComplete}
            />
          )}

          {/* BATTLE MODE */}
          {step === 'battle' && quizData && (
            <motion.div
              key="battle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <ArenaLayout 
                bossName={quizData.boss_name}
                bossImageUrl={bossImageUrl || quizData.boss_image_url}
                backgroundImageUrl={arenaBgUrl}
                mentorName={selectedMentor.name}
                mentorAvatar={selectedMentor.avatar}
                questions={quizData.questions}
                onComplete={handleBattleComplete}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Chat Overlay */}
      <ChatOverlay 
        mentorName={selectedMentor.name}
        mentorStyle={selectedMentor.style}
        avatarUrl={selectedMentor.avatar}
      />
    </main>
  );
}
