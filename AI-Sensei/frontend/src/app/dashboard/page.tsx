'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Trophy, Star, Clock, Zap, Play } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    const savedUser = localStorage.getItem('anime_tutor_user');
    if (!savedUser) {
        router.push('/login');
        return;
    }
    setUser(JSON.parse(savedUser));
    
    const savedXp = localStorage.getItem('anime_tutor_xp');
    const savedLevel = localStorage.getItem('anime_tutor_level');
    if (savedXp) setXp(parseInt(savedXp));
    if (savedLevel) setLevel(parseInt(savedLevel));
  }, [router]);

  return (
    <div className="min-h-screen bg-[#0a0a1f] text-white p-6 md:p-12 font-sans">
        <header className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-2">
                <Zap className="text-yellow-400 fill-yellow-400" />
                <h1 className="text-xl font-black italic bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                    ANIME TUTOR AI
                </h1>
            </div>
            <button 
                onClick={() => {
                    localStorage.removeItem('anime_tutor_user');
                    router.push('/login');
                }}
                className="text-sm text-gray-400 hover:text-white"
            >
                Logout
            </button>
        </header>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Profile Card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="col-span-1 bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden"
            >
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-purple-600/20 to-transparent" />
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-1 mb-4">
                        <img 
                            src={`https://api.dicebear.com/9.x/notionists/svg?seed=${user?.email || 'User'}`} 
                            alt="Avatar" 
                            className="w-full h-full rounded-full bg-black"
                        />
                    </div>
                    <h2 className="text-2xl font-bold">{user?.name || 'Student'}</h2>
                    <p className="text-purple-400 font-mono text-sm mb-6">Rank: Novice Sorcerer</p>

                    <div className="w-full space-y-4">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Level {level}</span>
                            <span className="font-bold">{xp} XP</span>
                        </div>
                        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                                style={{ width: `${(xp % 500) / 5}%` }}
                            />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Main Actions */}
            <div className="col-span-1 md:col-span-2 space-y-8">
                {/* Start Learning Banner */}
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 border border-white/10 rounded-2xl p-8 flex justify-between items-center group cursor-pointer hover:border-purple-500/50 transition-all"
                    onClick={() => router.push('/')}
                >
                    <div>
                        <h3 className="text-3xl font-bold mb-2">Continue Your Journey</h3>
                        <p className="text-gray-300">Ready to learn something new today?</p>
                    </div>
                    <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-purple-500 transition-colors">
                        <Play className="w-8 h-8 fill-white" />
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                        <Trophy className="w-8 h-8 text-yellow-400 mb-2" />
                        <div className="text-2xl font-bold">0</div>
                        <div className="text-sm text-gray-400">Bosses Defeated</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                        <Star className="w-8 h-8 text-purple-400 mb-2" />
                        <div className="text-2xl font-bold">0</div>
                        <div className="text-sm text-gray-400">Perfect Scores</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}