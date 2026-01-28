import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export const SplashScreen = () => {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 5000); // Auto-hide after 2s
    return () => clearTimeout(timer);
  }, []);

  if (!showSplash) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="splash"
        className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#003864] via-[#005DAA] to-[#00A3FF]"
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-20"></div> {/* Overlay */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center relative z-10"
        >
          <img
            src="/images/kolabryaLogo.png"
            alt="Kolabrya Logo"
            className="w-20 h-20 mx-auto mb-4 animate-pulse drop-shadow-lg"
          />
          <h1 className="text-3xl font-bold text-white tracking-wide drop-shadow">Kolabrya AI</h1>
          <p className="text-sm text-white/80 mt-1">Empowering Law with AI</p>

          {/* Loading Dots Animation */}
          <div className="mt-4 flex items-center justify-center space-x-1">
            <motion.span
              className="w-2 h-2 bg-white rounded-full"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 1, delay: 0 }}
            />
            <motion.span
              className="w-2 h-2 bg-white rounded-full"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
            />
            <motion.span
              className="w-2 h-2 bg-white rounded-full"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
