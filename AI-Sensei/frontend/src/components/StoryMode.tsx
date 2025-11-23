import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Volume2 } from 'lucide-react';

interface StoryModeProps {
  story: string;
  characterName: string;
  dialogue: string;
  audioUrl?: string;
  avatarUrl?: string;
  imageUrl?: string;
  onComplete: () => void;
}

const StoryMode: React.FC<StoryModeProps> = ({ story, characterName, dialogue, audioUrl, avatarUrl, imageUrl, onComplete }) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play().catch(e => console.log("Audio autoplay blocked:", e));
    }
  }, [audioUrl]);

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-white">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-gray-900/80 backdrop-blur-md border border-purple-500/30 rounded-xl p-8 shadow-2xl"
      >
        <div className="flex items-center gap-4 mb-6">
          {avatarUrl && (
            <img 
              src={avatarUrl} 
              alt={characterName} 
              className="w-16 h-16 rounded-full border-2 border-purple-500 bg-white/10"
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="text-yellow-400 w-5 h-5" />
              <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                {characterName}
              </h2>
            </div>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Story Mode</p>
          </div>
        </div>

        <div className="space-y-6">
          {imageUrl && (
            <div className="w-full aspect-video rounded-xl overflow-hidden border-2 border-white/10 shadow-2xl mb-6 relative group">
              <img 
                src={imageUrl} 
                alt="Story Scene" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                 <p className="text-white/80 text-xs font-mono tracking-widest uppercase">Scene Visualization</p>
              </div>
            </div>
          )}

          <div className="bg-black/40 p-6 rounded-lg border-l-4 border-purple-500">
            <p className="text-lg leading-relaxed text-gray-200 italic">
              "{story}"
            </p>
          </div>

          <div className="flex items-start gap-4 mt-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold shadow-lg shrink-0">
              {characterName[0]}
            </div>
            <div className="bg-white/10 p-4 rounded-lg rounded-tl-none flex-1 relative group">
              <div className="flex justify-between items-center mb-1">
                <p className="text-purple-300 text-sm font-bold">{characterName} says:</p>
                {audioUrl && (
                  <button 
                    onClick={playAudio}
                    className="p-1 hover:bg-white/10 rounded-full transition-colors"
                    title="Replay Voice"
                  >
                    <Volume2 className="w-4 h-4 text-purple-300" />
                  </button>
                )}
              </div>
              <p className="text-xl font-medium text-white">
                "{dialogue}"
              </p>
              {audioUrl && (
                <audio ref={audioRef} src={`http://localhost:8000${audioUrl}`} />
              )}
            </div>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onComplete}
          className="mt-8 w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-bold text-lg flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-purple-500/25 transition-all"
        >
          Start Boss Battle <ArrowRight className="w-5 h-5" />
        </motion.button>
      </motion.div>
    </div>
  );
};

export default StoryMode;
