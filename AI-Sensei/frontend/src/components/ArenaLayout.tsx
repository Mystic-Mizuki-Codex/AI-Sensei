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
        const res = await fetch('http://localhost:8000/speak_free', {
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
        <div className="relative z-10 w-full h-[60vh] flex justify-between items-end px-4 md:px-20 pb-10">
            
            {/* Player Side (Left/Bottom) */}
            <motion.div 
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="relative group"
            >
                {/* Player Health Bar - Floating Above */}
                <div className="absolute -top-24 left-0 bg-gray-800/90 backdrop-blur border border-blue-500/50 p-3 rounded-lg shadow-lg w-56 transform -skew-x-6">
                    <div className="flex justify-between text-sm font-bold mb-1 text-blue-300">
                        <span>{mentorName}</span>
                        <span>Lv. 50</span>
                    </div>
                    <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden border border-gray-600">
                        <div 
                            className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500"
                            style={{ width: `${playerHealth}%` }}
                        />
                    </div>
                    <div className="text-right text-xs text-gray-400 mt-1 font-mono">{playerHealth}/100 HP</div>
                </div>

                <img 
                    src={mentorAvatar} 
                    alt="Player" 
                    className="h-48 md:h-64 object-contain drop-shadow-[0_0_30px_rgba(59,130,246,0.5)] filter brightness-110"
                />
                <div className="w-full h-8 bg-black/50 rounded-[100%] blur-md absolute bottom-0 scale-x-150" />
            </motion.div>

            {/* Boss Side (Right/Top) */}
            <motion.div 
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="relative group"
            >
                 {/* Boss Health Bar - Floating Above */}
                 <div className="absolute -top-24 right-0 bg-gray-800/90 backdrop-blur border border-red-500/50 p-3 rounded-lg shadow-lg w-56 transform skew-x-6">
                    <div className="flex justify-between text-sm font-bold mb-1 text-red-300">
                        <span>{bossName}</span>
                        <span>Lv. ??</span>
                    </div>
                    <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden border border-gray-600">
                        <div 
                            className="h-full bg-gradient-to-r from-red-500 to-red-700 transition-all duration-500"
                            style={{ width: `${bossHealth}%` }}
                        />
                    </div>
                    <div className="text-right text-xs text-gray-400 mt-1 font-mono">{Math.ceil(bossHealth)}% HP</div>
                </div>

                <img 
                    src={bossImageUrl || "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=Boss"} 
                    alt="Boss" 
                    className="h-56 md:h-80 object-contain drop-shadow-[0_0_30px_rgba(239,68,68,0.5)] filter brightness-110"
                />
                <div className="w-full h-10 bg-black/50 rounded-[100%] blur-xl absolute bottom-0 scale-x-125" />
            </motion.div>
        </div>

        {/* Battle Interface (Bottom) */}
        <div className="absolute bottom-0 w-full h-[40vh] bg-gray-900/95 border-t-4 border-gray-700 p-6 grid grid-cols-1 md:grid-cols-3 gap-6 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
            
            {/* Battle Log */}
            <div className="md:col-span-1 bg-black/50 rounded-xl p-4 border border-gray-700 overflow-y-auto font-mono text-sm shadow-inner">
                <h3 className="text-gray-500 text-xs uppercase tracking-widest mb-2 border-b border-gray-800 pb-1">Battle Log</h3>
                <div className="flex flex-col gap-2">
                    {battleLog.map((log, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`p-2 rounded ${log.includes("Critical") ? "bg-green-900/30 text-green-300" : log.includes("Missed") ? "bg-red-900/30 text-red-300" : "text-gray-300"}`}
                        >
                            <span className="mr-2 text-gray-600">{">"}</span>
                            {log}
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Question & Options */}
            <div className="md:col-span-2 flex flex-col gap-4">
                <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl">
                    <h3 className="text-blue-300 text-lg font-bold mb-2">Tactical Analysis:</h3>
                    <p className="text-xl text-white leading-relaxed">{questions[currentQuestion].question}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 h-full">
                    {questions[currentQuestion].options.map((option, index) => (
                        <button
                            key={index}
                            onClick={() => handleAnswer(index)}
                            disabled={isAnswered}
                            className={`
                                relative overflow-hidden p-4 rounded-xl border-2 text-left transition-all duration-200 group
                                ${selectedOption === index 
                                    ? index === questions[currentQuestion].correct_answer 
                                        ? "bg-green-600 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)]" 
                                        : "bg-red-600 border-red-400 text-white"
                                    : "bg-gray-800 border-gray-600 hover:bg-gray-700 hover:border-blue-400 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                }
                            `}
                        >
                            <span className="absolute top-2 right-3 text-xs font-bold opacity-30 group-hover:opacity-100 transition-opacity">OPT-{index + 1}</span>
                            <span className="font-bold text-lg">{option}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default ArenaLayout;