'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Trophy, Zap, Play, Activity, Cpu, Brain, Target, Shield, BookOpen, Sword } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    const savedXp = localStorage.getItem('anime_tutor_xp');
    const savedLevel = localStorage.getItem('anime_tutor_level');
    if (savedXp) setXp(parseInt(savedXp));
    if (savedLevel) setLevel(parseInt(savedLevel));
  }, []);

  return (
    <div className="h-screen bg-[#0a0a0a] text-white font-sans overflow-hidden relative selection:bg-purple-500/30 flex flex-col justify-center">
        {/* Global Background Elements (Matching Landing Page) */}
        <div className="fixed inset-0 z-0 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto p-4 md:p-8 w-full">
            {/* Header */}
            <header className="flex justify-between items-end mb-6 border-b border-white/10 pb-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Zap className="text-yellow-400 fill-yellow-400 w-5 h-5" />
                        <span className="text-yellow-500 font-bold tracking-wider text-xs">ANIME TUTOR AI</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black italic tracking-tighter text-white pr-8 pb-2">
                        CHARACTER <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 pr-3">SHEET</span>
                    </h1>
                </div>
                <div className="text-right hidden md:block">
                    <button 
                        onClick={() => router.push('/')}
                        className="group flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all hover:border-purple-500/50"
                    >
                        <span className="font-bold text-sm group-hover:text-purple-400 transition-colors">RETURN TO MENU</span>
                        <Play className="w-4 h-4 fill-white group-hover:fill-purple-400 transition-colors" />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Character Card */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-4 space-y-4"
                >
                    {/* Character Portrait Card */}
                    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-5 relative overflow-hidden shadow-2xl">
                        {/* Decorative Borders */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500"></div>
                        
                        <div className="flex flex-col items-center relative z-10">
                            <div className="w-36 h-36 rounded-full p-1 bg-gradient-to-br from-purple-500 to-pink-500 mb-4 shadow-[0_0_30px_rgba(168,85,247,0.4)]">
                                <img 
                                    src={`https://api.dicebear.com/9.x/adventurer/svg?seed=Alex&skinColor=f2d3b1&backgroundColor=b6e3f4`} 
                                    alt="Avatar" 
                                    className="w-full h-full rounded-full bg-gray-900 object-cover"
                                />
                            </div>
                            
                            <h2 className="text-2xl font-black text-white mb-1 tracking-tight">Student</h2>
                            <div className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[10px] font-bold tracking-wider mb-4">
                                NOVICE SORCERER
                            </div>

                            {/* Level Progress */}
                            <div className="w-full space-y-3 bg-white/5 p-4 rounded-xl border border-white/5">
                                <div className="flex justify-between items-end">
                                    <span className="text-gray-400 text-xs font-bold uppercase">Current Level</span>
                                    <span className="text-2xl font-black text-white">{level}</span>
                                </div>
                                <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                                        style={{ width: `${(xp % 500) / 5}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 font-mono">
                                    <span>{xp % 500} XP</span>
                                    <span>NEXT: 500 XP</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Action: Enter Simulation */}
                    <button 
                        onClick={() => router.push('/')}
                        className="w-full group relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 p-1 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-purple-500/25"
                    >
                        <div className="relative bg-black/20 h-full rounded-xl p-4 flex items-center justify-center gap-3 backdrop-blur-sm">
                            <Play className="w-6 h-6 fill-white" />
                            <span className="font-black text-lg tracking-wide">START LEARNING</span>
                        </div>
                    </button>
                </motion.div>

                {/* Right Column: Stats & Quests */}
                <div className="lg:col-span-8 space-y-4">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {[
                            { label: "INTELLECT", val: "85", icon: Brain, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
                            { label: "FOCUS", val: "92", icon: Target, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
                            { label: "DEFENSE", val: "64", icon: Shield, color: "text-pink-400", bg: "bg-pink-500/10", border: "border-pink-500/20" },
                        ].map((stat, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className={`bg-black/40 backdrop-blur-md border ${stat.border} p-4 rounded-2xl flex items-center gap-3 hover:bg-white/5 transition-colors`}
                            >
                                <div className={`p-2 rounded-xl ${stat.bg} ${stat.color}`}>
                                    <stat.icon className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="text-gray-500 text-[10px] font-bold tracking-wider mb-0.5">{stat.label}</div>
                                    <div className="text-2xl font-black text-white">{stat.val}</div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Quest Log */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 min-h-[300px]"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-yellow-500/10 rounded-lg">
                                <Activity className="w-5 h-5 text-yellow-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Quest Log</h3>
                        </div>
                        
                        <div className="space-y-4">
                            {[
                                { action: "Completed Simulation", detail: "Quantum Physics 101", time: "2h ago", xp: "+150 XP", type: "quest" },
                                { action: "Boss Defeated", detail: "The Entropy Beast", time: "1d ago", xp: "+500 XP", type: "boss" },
                                { action: "Rank Up", detail: "Novice -> Apprentice", time: "3d ago", xp: "LEVEL UP", type: "achievement" },
                            ].map((log, i) => (
                                <div key={i} className="group flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-purple-500/30 hover:bg-white/10 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                            log.type === 'boss' ? 'bg-red-500/20 text-red-400' : 
                                            log.type === 'achievement' ? 'bg-yellow-500/20 text-yellow-400' : 
                                            'bg-blue-500/20 text-blue-400'
                                        }`}>
                                            {log.type === 'boss' ? <Sword className="w-5 h-5" /> : 
                                             log.type === 'achievement' ? <Trophy className="w-5 h-5" /> : 
                                             <BookOpen className="w-5 h-5" />}
                                        </div>
                                        <div>
                                            <div className="text-white font-bold text-lg group-hover:text-purple-300 transition-colors">{log.action}</div>
                                            <div className="text-gray-400 text-sm">{log.detail}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`font-black font-mono ${log.xp === 'LEVEL UP' ? 'text-yellow-400' : 'text-green-400'}`}>{log.xp}</div>
                                        <div className="text-gray-600 text-xs font-medium">{log.time}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    </div>
  );
}