'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';

export default function Signup() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock signup
    localStorage.setItem('anime_tutor_user', JSON.stringify({ email, name }));
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0a0a1f] text-white flex items-center justify-center relative overflow-hidden">
       {/* Background Elements */}
       <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px]" />
       <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl z-10"
      >
        <div className="flex justify-center mb-8">
            <div className="flex items-center gap-2">
                <Zap className="text-yellow-400 fill-yellow-400 w-8 h-8" />
                <h1 className="text-2xl font-black italic bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                    ANIME TUTOR AI
                </h1>
            </div>
        </div>

        <h2 className="text-2xl font-bold mb-6 text-center">Join the Academy</h2>

        <form onSubmit={handleSignup} className="space-y-4">
            <div>
                <label className="block text-sm text-gray-400 mb-1">Hero Name</label>
                <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="Your Name"
                />
            </div>
            <div>
                <label className="block text-sm text-gray-400 mb-1">Email</label>
                <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="student@academy.edu"
                />
            </div>
            <div>
                <label className="block text-sm text-gray-400 mb-1">Password</label>
                <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="••••••••"
                />
            </div>

            <button 
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg font-bold hover:shadow-lg hover:shadow-purple-500/25 transition-all flex items-center justify-center gap-2"
            >
                Start Journey <ArrowRight className="w-4 h-4" />
            </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
            Already enrolled? <a href="/login" className="text-purple-400 hover:text-purple-300">Login</a>
        </div>
      </motion.div>
    </div>
  );
}