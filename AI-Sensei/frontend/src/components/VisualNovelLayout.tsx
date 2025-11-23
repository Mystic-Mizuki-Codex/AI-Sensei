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
            className="w-full h-full object-cover opacity-60 blur-[2px]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-gray-900 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
      </div>

      {/* Character Sprite (Left Side) */}
      <div className="absolute bottom-0 left-[-5%] z-10 md:left-0 pointer-events-none">
        <motion.img
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            src={avatarUrl}
            alt={characterName}
            className="h-[75vh] md:h-[95vh] object-contain drop-shadow-[0_0_25px_rgba(0,0,0,0.5)]"
        />
      </div>

      {/* Dialogue Box (Biased towards Right) */}
      <div className="absolute bottom-8 left-0 w-full z-20 px-4 md:px-12 flex justify-end md:pr-24">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-5xl bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-visible"
        >
            {/* Decorative corner accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-purple-500" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-purple-500" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-purple-500" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-purple-500" />

          {/* Name Tag */}
          <div className="absolute -top-5 left-8 bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-2 rounded-t-lg border-t border-x border-white/20 shadow-lg z-30">
            <span className="font-bold text-lg tracking-wider uppercase">{characterName}</span>
          </div>

          <div className="flex flex-col gap-4 mt-4 max-h-[40vh] overflow-y-auto px-2 pr-4 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-white/10">
            {/* Story Text (Narrative) */}
            <div className="bg-black/40 p-4 rounded-lg border-l-4 border-purple-500">
                <p className="text-gray-300 italic text-sm md:text-base leading-relaxed">
                {story}
                </p>
            </div>

            {/* Dialogue Text */}
            <div className="flex items-start gap-4 mt-2">
                <p className="text-lg md:text-2xl font-medium leading-relaxed text-white flex-1 drop-shadow-md py-1">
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