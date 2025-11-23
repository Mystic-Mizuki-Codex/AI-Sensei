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
  { name: "Sensei Aiko", style: "Calm", color: "from-blue-500 to-cyan-400", desc: "Wise & Patient", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Blaze&skinColor=f8d9ce" },
  { name: "Blaze", style: "Energetic", color: "from-red-500 to-orange-500", desc: "Fiery & Intense", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Aiko" },
  { name: "Mizu", style: "Shy", color: "from-indigo-400 to-purple-400", desc: "Soft & Detailed", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Shiro" },
  { name: "Shiro", style: "Funny", color: "from-yellow-400 to-green-400", desc: "Joking & Smart", avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=Mizu" },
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
      if (data.boss_background_prompt) {
        const encodedPrompt = encodeURIComponent(data.boss_background_prompt);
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
    <main className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden font-sans selection:bg-purple-500 selection:text-white">
      {/* Global Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <AnimatePresence mode="wait">
        {/* LANDING PAGE */}
        {step === 'landing' && (
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative z-10 container mx-auto px-4 min-h-screen flex flex-col items-center justify-center py-24"
          >
            {/* Header */}
            <motion.div 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="absolute top-8 left-8 flex items-center gap-2"
            >
              <Zap className="text-yellow-400 w-8 h-8" />
              <span className="text-2xl font-bold tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-500 pr-2">
                ANIME TUTOR AI
              </span>
            </motion.div>

            {/* Dashboard Link */}
            <motion.div 
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="absolute top-8 right-8"
            >
                <button 
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 border border-white/10 transition-all"
                >
                    <User className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-medium">Dashboard</span>
                </button>
            </motion.div>

            {/* Hero Section */}
            <div className="text-center max-w-4xl mx-auto mb-12 mt-10">
              <motion.h1 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-5xl md:text-7xl font-black mb-6 tracking-tight"
              >
                LEARN LIKE A <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 animate-gradient-x">
                  PROTAGONIST
                </span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed"
              >
                Turn any boring topic into an epic anime saga. Master concepts, defeat bosses, and level up your knowledge.
              </motion.p>
            </div>

            {/* Mentor Selection */}
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mb-12"
            >
              <p className="text-center text-sm font-bold text-gray-500 uppercase tracking-widest mb-6">Choose Your Mentor</p>
              <div className="flex flex-wrap justify-center gap-6">
                {MENTORS.map((mentor) => (
                  <motion.button
                    key={mentor.name}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedMentor(mentor)}
                    className={`
                      relative group p-4 rounded-2xl border-2 transition-all duration-300 w-40 overflow-hidden
                      ${selectedMentor.name === mentor.name 
                        ? `border-white/20 shadow-[0_0_30px_rgba(168,85,247,0.4)]` 
                        : "border-gray-800 bg-gray-900/50 hover:border-gray-600"
                      }
                    `}
                  >
                    {/* Selected Background Gradient */}
                    {selectedMentor.name === mentor.name && (
                        <div className={`absolute inset-0 bg-gradient-to-br ${mentor.color} opacity-80`} />
                    )}

                    <div className="relative z-10 flex flex-col items-center">
                      <img 
                        src={mentor.avatar} 
                        alt={mentor.name} 
                        className="w-20 h-20 rounded-full mb-3 bg-black/20 p-1 backdrop-blur-sm"
                      />
                      <h3 className="font-bold text-sm drop-shadow-md">{mentor.name}</h3>
                      <p className="text-xs opacity-90 drop-shadow-md">{mentor.desc}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Input Area */}
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="w-full max-w-xl relative group"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200" />
              <div className="relative flex items-center bg-black rounded-2xl border border-gray-800 p-2 shadow-2xl">
                <Search className="ml-4 text-gray-500 w-6 h-6" />
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="What do you want to learn? (e.g. Photosynthesis)"
                  className="w-full bg-transparent border-none focus:ring-0 text-lg px-4 py-3 text-white placeholder-gray-600"
                  onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                />
                <button 
                  onClick={handleStart}
                  disabled={!topic}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl font-bold hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  GO
                </button>
              </div>
            </motion.div>

            {/* Features Grid */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full px-4"
            >
              {[
                { icon: BookOpen, title: "Story Mode", desc: "Learn concepts through narrative arcs" },
                { icon: Sword, title: "Boss Battles", desc: "Test your skills in epic quizzes" },
                { icon: Trophy, title: "Level Up", desc: "Gain XP and unlock achievements" },
              ].map((feature, i) => (
                <div key={i} className="p-6 rounded-2xl bg-gray-900/30 border border-white/5 hover:bg-gray-800/30 transition-colors">
                  <feature.icon className="w-8 h-8 text-purple-500 mb-4" />
                  <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-400">{feature.desc}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* LOADING STATES */}
        {(step === 'loading_story' || step === 'loading_battle') && (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-screen"
          >
            <div className="relative w-32 h-32 mb-8">
              <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full animate-ping"></div>
              <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin"></div>
              <img 
                src={selectedMentor.avatar} 
                alt="Loading"
                className="absolute inset-0 w-full h-full rounded-full opacity-50 animate-pulse p-2"
              />
            </div>
            <h3 className="text-3xl font-bold animate-pulse bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
              {step === 'loading_story' ? `Summoning ${selectedMentor.name}...` : 'Boss Approaching...'}
            </h3>
            <p className="text-gray-400 mt-4 text-lg">Generating AI Content</p>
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
              bossName={quizData.boss_name || storyData?.boss_name || "Unknown Boss"}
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

      {/* Chat Overlay */}
      <ChatOverlay 
        mentorName={selectedMentor.name}
        mentorStyle={selectedMentor.style}
        avatarUrl={selectedMentor.avatar}
      />
    </main>
  );
}
