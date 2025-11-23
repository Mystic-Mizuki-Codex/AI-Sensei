import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface Question {
  id: number;
  question: string;
  options: string[];
  correct_answer: number;
}

interface ArenaLayoutProps {
  bossName: string;
  bossImageUrl?: string;
  backgroundImageUrl?: string;
  mentorName: string;
  mentorAvatar?: string;
  questions: Question[];
  onComplete: (xp: number) => void;
}

const ArenaLayout: React.FC<ArenaLayoutProps> = ({ 
    bossName, 
    bossImageUrl, 
    backgroundImageUrl,
    mentorName, 
    mentorAvatar,
    questions, 
    onComplete 
}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [bossHealth, setBossHealth] = useState(100);
  const [playerHealth, setPlayerHealth] = useState(100);
  const [battleLog, setBattleLog] = useState<string[]>(["A wild Boss appeared!"]);

  useEffect(() => {
    const playQuestionAudio = async () => {
      try {
        const text = questions[currentQuestion].question;
        const res = await fetch('https://ai-sensei-1x3o.onrender.com/speak_free', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, voice: mentorName })
        });
        if (res.ok) {
          const blob = await res.blob();
          const audio = new Audio(URL.createObjectURL(blob));
          audio.play();
        }
      } catch (e) {
        console.error("Audio playback failed:", e);
      }
    };
    
    if (!showResult) {
        playQuestionAudio();
    }
  }, [currentQuestion, questions, mentorName, showResult]);

  const handleAnswer = (index: number) => {
    if (isAnswered) return;
    
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === questions[currentQuestion].correct_answer;

    if (isCorrect) {
      setScore(score + 100);
      setBossHealth(prev => Math.max(0, prev - (100 / questions.length)));
      setBattleLog(prev => [...prev, `Critical Hit! You dealt massive damage to ${bossName}!`]);
    } else {
      setPlayerHealth(prev => Math.max(0, prev - 20));
      setBattleLog(prev => [...prev, `Missed! ${bossName} counter-attacked!`]);
    }

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
        setIsAnswered(false);
      } else {
        setShowResult(true);
      }
    }, 2000);
  };

  if (showResult) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-gray-900 p-8 rounded-2xl border-2 border-yellow-500 shadow-2xl text-center max-w-md w-full"
        >
          <h2 className="text-4xl font-bold text-yellow-400 mb-4">VICTORY!</h2>
          <p className="text-xl mb-6 text-gray-300">You defeated {bossName}!</p>
          
          <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-orange-500 mb-8">
            +{score} XP
          </div>

          <button 
            onClick={() => onComplete(score)}
            className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg transition-colors uppercase tracking-widest"
          >
            Continue Journey
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-900 text-white font-mono">
        {/* Background - Dynamic Gradient or Image */}
        <div className="absolute inset-0 z-0">
            {backgroundImageUrl ? (
                <motion.img 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    src={backgroundImageUrl}
                    className="w-full h-full object-cover opacity-50 blur-sm"
                />
            ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900" />
            )}
        </div>
        
        {/* Battle Arena Container */}
        <div className="relative z-10 w-full h-[60vh] flex justify-between items-center px-4 md:px-32 pb-4">
            
            {/* Player Side (Left) */}
            <motion.div 
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="relative group flex flex-col items-center"
            >
                {/* Player HUD Card */}
                <div className="mb-2 bg-gray-900/80 backdrop-blur-md border border-blue-500/50 p-3 rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.3)] w-56 transform -skew-x-6 border-l-4 border-l-blue-500">
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-blue-300 text-base">{mentorName}</span>
                        <span className="text-[10px] bg-blue-900/50 px-2 py-0.5 rounded text-blue-200">LVL 50</span>
                    </div>
                    <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-700 relative">
                        <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500 relative z-10"
                            style={{ width: `${playerHealth}%` }}
                        />
                        {/* Grid pattern overlay on health bar */}
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30 z-20 mix-blend-overlay"></div>
                    </div>
                    <div className="flex justify-between mt-1 text-[10px] font-mono text-gray-400">
                        <span>HP</span>
                        <span>{playerHealth}/100</span>
                    </div>
                </div>

                {/* Player Avatar with Glow/Border */}
                <div className="relative">
                    <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full animate-pulse"></div>
                    <img 
                        src={mentorAvatar} 
                        alt="Player" 
                        className="relative z-10 h-48 md:h-64 object-contain drop-shadow-[0_0_15px_rgba(59,130,246,0.8)] hover:scale-105 transition-transform duration-300"
                    />
                </div>
            </motion.div>

            {/* VS Badge (Center) */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-0 opacity-20 pointer-events-none">
                <span className="text-[10rem] md:text-[15rem] font-black italic text-white tracking-tighter">VS</span>
            </div>

            {/* Boss Side (Right) */}
            <motion.div 
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="relative group flex flex-col items-center"
            >
                 {/* Boss HUD Card */}
                 <div className="mb-2 bg-gray-900/80 backdrop-blur-md border border-red-500/50 p-3 rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.3)] w-56 transform skew-x-6 border-r-4 border-r-red-500">
                    <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-red-300 text-base">{bossName}</span>
                        <span className="text-[10px] bg-red-900/50 px-2 py-0.5 rounded text-red-200">BOSS</span>
                    </div>
                    <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-700 relative">
                        <div 
                            className="h-full bg-gradient-to-r from-red-600 to-orange-600 transition-all duration-500 relative z-10"
                            style={{ width: `${bossHealth}%` }}
                        />
                         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30 z-20 mix-blend-overlay"></div>
                    </div>
                    <div className="flex justify-between mt-1 text-[10px] font-mono text-gray-400">
                        <span>HP</span>
                        <span>{Math.ceil(bossHealth)}%</span>
                    </div>
                </div>

                {/* Boss Image with Frame */}
                <div className="relative group-hover:scale-105 transition-transform duration-500">
                    {/* Dark Aura */}
                    <div className="absolute -inset-4 bg-red-600/20 blur-2xl rounded-full animate-pulse"></div>
                    
                    {/* Image Container with Border/Mask */}
                    <div className="relative z-10 rounded-3xl border-4 border-red-500/30 overflow-hidden shadow-2xl bg-black/20 backdrop-blur-sm">
                        <img 
                            src={bossImageUrl || "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Boss"} 
                            alt="Boss" 
                            className="h-48 md:h-64 w-48 md:w-64 object-cover"
                        />
                        {/* Glitch Overlay Effect */}
                        <div className="absolute inset-0 bg-gradient-to-t from-red-900/40 to-transparent mix-blend-overlay"></div>
                    </div>
                </div>
            </motion.div>
        </div>

        {/* Battle Interface (Bottom) */}
        <div className="absolute bottom-0 w-full h-[40vh] bg-gray-900/95 border-t-4 border-gray-700 p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
            
            {/* Battle Log (Terminal Style) */}
            <div className="md:col-span-1 bg-black rounded-lg p-4 border border-gray-700 overflow-y-auto font-mono text-xs shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-black">
                <div className="flex items-center justify-between mb-2 border-b border-gray-800 pb-1 sticky top-0 bg-black z-10">
                    <span className="text-green-500 font-bold tracking-widest">COMBAT_LOG</span>
                    <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/>
                        <div className="w-2 h-2 rounded-full bg-yellow-500"/>
                        <div className="w-2 h-2 rounded-full bg-green-500"/>
                    </div>
                </div>
                <div className="flex flex-col gap-1.5">
                    {battleLog.map((log, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`p-1.5 rounded border-l-2 ${
                                log.includes("Critical") ? "border-green-500 bg-green-900/20 text-green-400" : 
                                log.includes("Missed") ? "border-red-500 bg-red-900/20 text-red-400" : 
                                "border-gray-600 text-gray-400"
                            }`}
                        >
                            <span className="mr-2 opacity-50">[{new Date().toLocaleTimeString([], {hour12: false, hour: "2-digit", minute:"2-digit"})}]</span>
                            {log}
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Question & Options */}
            <div className="md:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
                {/* Question Box */}
                <div className="bg-blue-900/10 border border-blue-500/30 p-4 rounded-xl relative overflow-hidden shrink-0">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                    <h3 className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
                        Tactical Analysis
                    </h3>
                    <p className="text-lg md:text-xl text-white leading-snug font-medium">{questions[currentQuestion].question}</p>
                </div>

                {/* Options Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto pr-2 pb-16 scrollbar-thin scrollbar-thumb-blue-500/50 scrollbar-track-transparent">
                    {questions[currentQuestion].options.map((option, index) => (
                        <button
                            key={index}
                            onClick={() => handleAnswer(index)}
                            disabled={isAnswered}
                            className={`
                                relative overflow-hidden p-4 rounded-lg border transition-all duration-200 group text-left min-h-[80px] flex items-center
                                ${selectedOption === index 
                                    ? index === questions[currentQuestion].correct_answer 
                                        ? "bg-green-500/20 border-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]" 
                                        : "bg-red-500/20 border-red-500 text-white"
                                    : "bg-gray-800/50 border-gray-700 hover:bg-gray-700/80 hover:border-blue-400 hover:shadow-[0_0_10px_rgba(59,130,246,0.2)]"
                                }
                            `}
                        >
                            {/* Tech decoration */}
                            <div className="absolute top-0 right-0 p-1">
                                <span className="text-[10px] font-mono opacity-30 group-hover:opacity-100 transition-opacity text-cyan-400">OPT_0{index + 1}</span>
                            </div>
                            
                            <span className={`font-medium text-sm md:text-base ${selectedOption === index ? "text-white" : "text-gray-300 group-hover:text-white"}`}>
                                {option}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default ArenaLayout;