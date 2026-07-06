"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Home } from "lucide-react";

interface LoadingScreenProps {
  onFinished: () => void;
}

export default function LoadingScreen({ onFinished }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 18) + 6;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(onFinished, 500); // Delay fade out slightly
          return 100;
        }
        return next;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [onFinished]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-main">
      <div className="flex flex-col items-center space-y-6 max-w-[240px] w-full">
        
        {/* Animated logo symbol */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: "easeInOut",
          }}
          className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-primary-main to-primary-hover flex items-center justify-center text-white shadow-xl shadow-primary-main/20 border border-white/5"
        >
          <Home size={30} className="stroke-[2.5]" />
        </motion.div>

        {/* Text Details */}
        <div className="text-center space-y-1.5">
          <h2 className="text-2xl tracking-tight text-text-main" style={{ fontFamily: 'Maybro, serif' }}>
            MQBoysPG
          </h2>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-muted-main animate-pulse">
            Loading Premium Spaces...
          </p>
        </div>

        {/* Progress bar container */}
        <div className="w-full h-1 bg-border-main rounded-full overflow-hidden relative">
          <motion.div
            style={{ width: `${Math.min(progress, 100)}%` }}
            className="h-full bg-primary-main rounded-full shadow-[0_0_8px_var(--primary-main)]"
            transition={{ ease: "easeOut" }}
          />
        </div>
      </div>
    </div>
  );
}
