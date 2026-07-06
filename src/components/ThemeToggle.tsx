"use client";

import React from "react";
import { useTheme } from "./ThemeProvider";
import { Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative p-2.5 rounded-full bg-card-main text-text-main border border-border-main hover:bg-bg-main transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-main/50"
      aria-label="Toggle dark mode"
      id="theme-toggle-btn"
    >
      <motion.div
        initial={false}
        animate={{ rotate: theme === "dark" ? 180 : 0, scale: theme === "dark" ? 0 : 1 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="absolute inset-2.5"
      >
        <Sun size={20} className="w-5 h-5 text-amber-500 fill-amber-500" />
      </motion.div>
      
      <motion.div
        initial={false}
        animate={{ rotate: theme === "dark" ? 0 : -180, scale: theme === "dark" ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="flex items-center justify-center w-5 h-5"
      >
        <Moon size={20} className="w-5 h-5 text-indigo-400 fill-indigo-400" />
      </motion.div>
    </button>
  );
}
