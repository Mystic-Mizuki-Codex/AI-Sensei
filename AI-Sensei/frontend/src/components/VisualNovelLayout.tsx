import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Volume2 } from 'lucide-react';

interface VisualNovelLayoutProps {
  story: string;
  characterName: string;
  dialogue: string;
  audioUrl?: string;
  avatarUrl?: string;
  imageUrl?: string;
  onComplete: () => void;
}

const VisualNovelLayout: React.FC<VisualNovelLayoutProps> = ({
  story,
  characterName,
  dialogue,
  audioUrl,
  avatarUrl,
  imageUrl,
  onComplete,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play().catch((e) => console.log("Audio autoplay blocked:", e));
    }
  }, [audioUrl]);

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white">
      {/* Background Image (Full Screen) */}
      <div className="absolute inset-0 z-0">
        {imageUrl ? (
          <motion.img
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5 }}
            src={imageUrl}
            alt="Background"
            className="w-full h-full object-cover opacity-60 blur-sm"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-gray-900 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
      </div>

      {/* Character Sprite (Left/Center) */}
      <div className="absolute bottom-0 left-10 z-10 md:left-32">
        <motion.img
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            src={avatarUrl}
            alt={characterName}
            className="h-[60vh] md:h-[80vh] object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
        />
      </div>

      {/* Dialogue Box (Bottom) */}
      <div className="absolute bottom-0 left-0 w-full z-20 p-4 md:p-8">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="max-w-5xl mx-auto bg-black/80 backdrop-blur-md border-2 border-white/20 rounded-xl p-6 shadow-2xl relative overflow-hidden"
        >
            {/* Decorative corner accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-purple-500" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-purple-500" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-purple-500" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-purple-500" />

          {/* Name Tag */}
          <div className="absolute -top-5 left-8 bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-2 rounded-t-lg border-t border-x border-white/20 shadow-lg">
            <span className="font-bold text-lg tracking-wider uppercase">{characterName}</span>
          </div>

          <div className="flex flex-col gap-4 mt-2 max-h-[30vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-black/20">
            {/* Story Text (Narrative) */}
            <p className="text-gray-400 italic text-sm border-l-2 border-gray-600 pl-3 mb-2">
              {story}
            </p>

            {/* Dialogue Text */}
            <div className="flex items-start gap-4">
                <p className="text-xl md:text-2xl font-medium leading-relaxed text-white flex-1 pb-4">
                "{dialogue}"
                </p>
                
                {/* Audio Controls */}
                {audioUrl && (
                    <button onClick={playAudio} className="p-2 hover:bg-white/10 rounded-full transition-colors flex-shrink-0">
                        <Volume2 className="w-6 h-6 text-purple-400" />
                    </button>
                )}
            </div>
          </div>

          {/* Next Button */}
          <div className="absolute bottom-4 right-4">
            <button 
                onClick={onComplete}
                className="flex items-center gap-2 px-6 py-2 bg-white/10 hover:bg-purple-600/50 border border-white/20 rounded-full transition-all group"
            >
                <span className="text-sm font-bold uppercase tracking-widest">Next Phase</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {audioUrl && <audio ref={audioRef} src={`http://localhost:8000${audioUrl}`} />}
        </motion.div>
      </div>
    </div>
  );
};

export default VisualNovelLayout;