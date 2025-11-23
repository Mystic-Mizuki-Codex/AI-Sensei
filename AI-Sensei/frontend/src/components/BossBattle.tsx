import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sword, Shield, Heart } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correct_answer: number;
}

interface BossBattleProps {
  bossName: string;
  bossImageUrl?: string;
  mentorName: string;
  questions: Question[];
  onComplete: (xp: number) => void;
}

const BossBattle: React.FC<BossBattleProps> = ({ bossName, bossImageUrl, mentorName, questions, onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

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
    
    playQuestionAudio();
  }, [currentQuestion, questions]);

  const handleAnswer = (index: number) => {
    if (isAnswered) return;
    
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === questions[currentQuestion].correct_answer) {
      setScore(score + 100);
    }

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
        setIsAnswered(false);
      } else {
        setShowResult(true);
      }
    }, 1500);
  };

  if (showResult) {
    return (
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[50vh] text-white p-8"
      >
        <div className="bg-gray-900/90 p-8 rounded-2xl border-2 border-yellow-500 shadow-2xl text-center max-w-md w-full">
          <h2 className="text-4xl font-bold text-yellow-400 mb-4">Victory!</h2>
          <p className="text-xl mb-6">You defeated {bossName}!</p>
          
          <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-orange-500 mb-8">
            +{score} XP
          </div>

          <button 
            onClick={() => onComplete(score)}
            className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg transition-colors"
          >
            Continue Journey
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto p-4 text-white">
      {/* Boss Image & Health Bar */}
      <div className="mb-8 relative">
        {bossImageUrl && (
            <div className="flex justify-center mb-6">
                <div className="relative w-48 h-48">
                    <img 
                        src={bossImageUrl} 
                        alt={bossName} 
                        className="w-full h-full object-cover rounded-full border-4 border-red-600 shadow-[0_0_30px_rgba(220,38,38,0.6)] animate-pulse-slow z-10 relative bg-black" 
                    />
                    <div className="absolute inset-0 rounded-full bg-red-600 blur-xl opacity-50 animate-pulse"></div>
                </div>
            </div>
        )}

        <div className="bg-gray-800 rounded-full h-6 overflow-hidden border border-red-900 relative shadow-lg">
          <div 
            className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-500"
            style={{ width: `${100 - (currentQuestion / questions.length) * 100}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white shadow-sm z-10">
            BOSS HP: {bossName}
          </div>
        </div>
      </div>

      <motion.div
        key={currentQuestion}
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -50, opacity: 0 }}
        className="bg-gray-900/80 backdrop-blur border border-blue-500/30 p-8 rounded-xl shadow-xl"
      >
        <div className="flex justify-between items-center mb-6">
          <span className="text-blue-400 font-mono text-sm">BATTLE PHASE {currentQuestion + 1}/{questions.length}</span>
          <div className="flex items-center gap-2 text-yellow-400">
            <Sword className="w-5 h-5" />
            <span className="font-bold">{score} XP</span>
          </div>
        </div>

        <h3 className="text-2xl font-bold mb-8 leading-tight">
          {questions[currentQuestion].question}
        </h3>

        <div className="grid gap-4">
          {questions[currentQuestion].options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(index)}
              disabled={isAnswered}
              className={`
                p-4 rounded-lg text-left font-medium transition-all border-2
                ${isAnswered 
                  ? index === questions[currentQuestion].correct_answer
                    ? 'bg-green-500/20 border-green-500 text-green-300'
                    : index === selectedOption
                      ? 'bg-red-500/20 border-red-500 text-red-300'
                      : 'bg-gray-800/50 border-transparent opacity-50'
                  : 'bg-gray-800/50 border-transparent hover:bg-blue-600/20 hover:border-blue-500'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border
                  ${isAnswered && index === questions[currentQuestion].correct_answer ? 'border-green-500 bg-green-500 text-black' : 'border-gray-600 bg-gray-800'}
                `}>
                  {String.fromCharCode(65 + index)}
                </div>
                {option}
              </div>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default BossBattle;
