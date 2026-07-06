"use client";

import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Sparkles, Compass } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

interface GridParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number; // stores column index
  vy: number; // stores row index
  size: number;
  angle: number;
  waveSpeed: number;
}

export default function Hero() {
  const [typedText, setTypedText] = useState("");
  const fullText = "Handcrafted comfort for students & professionals.";
  const heroRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { scrollY } = useScroll();
  // Parallax transforms
  const yBg = useTransform(scrollY, [0, 800], [0, 150]);
  const opacityText = useTransform(scrollY, [0, 500], [1, 0]);

  // Typing Effect
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setTypedText(fullText.substring(0, index));
      index++;
      if (index > fullText.length) {
        // Hold for 3s and reset
        setTimeout(() => {
          index = 0;
        }, 3000);
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Interactive Structured Grid Particle System
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: GridParticle[] = [];
    const mouse = { x: -1000, y: -1000, radius: 140 };

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      initGrid();
    };

    const initGrid = () => {
      particles = [];
      const spacing = 40; // Defined grid spacing (not scattered)
      const cols = Math.ceil(canvas.width / spacing) + 1;
      const rows = Math.ceil(canvas.height / spacing) + 1;

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const x = c * spacing;
          const y = r * spacing;
          particles.push({
            x,
            y,
            baseX: x,
            baseY: y,
            vx: c, // col index
            vy: r, // row index
            size: 2.2, // defined dot size
            angle: (c * 0.15) + (r * 0.15), // staggered grid angles
            waveSpeed: 0.02,
          });
        }
      }
    };

    let time = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.025; // Wave oscillation speed
      
      const isDark = document.documentElement.classList.contains("dark");
      // Darker opacity configurations for clear visibility
      ctx.fillStyle = isDark ? "rgba(213, 152, 125, 0.45)" : "rgba(59, 36, 24, 0.35)";

      particles.forEach((p) => {
        // Structured rippling waves across grid coordinates
        const waveX = Math.sin(time + p.vx * 0.25) * 8;
        const waveY = Math.cos(time + p.vy * 0.25) * 8;
        
        const currentBaseX = p.baseX + waveX;
        const currentBaseY = p.baseY + waveY;

        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        let targetX = currentBaseX;
        let targetY = currentBaseY;

        // Interactive mouse avoidance/warp
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          // Displace grid points away from cursor coordinates
          targetX = p.x + Math.cos(angle) * force * 50;
          targetY = p.y + Math.sin(angle) * force * 50;
        }

        // Smooth spring ease return back to grid layout path
        p.x += (targetX - p.x) * 0.12;
        p.y += (targetY - p.y) * 0.12;

        // Draw grid point (fillRect is optimized for rendering massive coordinate meshes at 60 FPS)
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    animate();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    const container = heroRef.current;
    if (container) {
      container.addEventListener("mousemove", handleMouseMove);
      container.addEventListener("mouseleave", handleMouseLeave);
    }

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
      if (container) {
        container.removeEventListener("mousemove", handleMouseMove);
        container.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center pt-28 pb-24 overflow-hidden bg-bg-main"
    >
      {/* Wave Interactive Particle Grid Canvas */}
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Parallax Background Grid & Blobs */}
      <motion.div style={{ y: yBg }} className="absolute inset-0 z-0 pointer-events-none">
        {/* Animated Gradient Blobs */}
        <div className="absolute top-1/4 left-1/10 w-96 h-96 rounded-full bg-primary-main/10 dark:bg-primary-main/5 blur-3xl animate-pulse duration-[8000ms]" />
        <div className="absolute bottom-1/4 right-1/10 w-96 h-96 rounded-full bg-secondary-main/10 dark:bg-secondary-main/5 blur-3xl animate-pulse duration-[10000ms]" />
        <div className="absolute top-1/2 right-1/4 w-80 h-80 rounded-full bg-accent-main/10 dark:bg-accent-main/5 blur-2xl animate-pulse duration-[6000ms]" />
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:40px_40px]" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-20 relative w-full z-10 grid grid-cols-1 lg:grid-cols-12 gap-20 items-center">
        {/* Hero Left Content */}
        <motion.div 
          style={{ opacity: opacityText }}
          className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-10"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-main/5 border border-primary-main/10 text-xs font-bold uppercase tracking-wider text-primary-main"
          >
            <Sparkles size={13} className="animate-spin text-secondary-main" />
            The Ultimate Boys' Co-Living Space
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight leading-[1.05] text-text-main italic"
            style={{ fontFamily: "TrovicalCalm, 'Cormorant Garamond', serif" }}
          >
            Premium Living for <br />
            <span className="bg-gradient-to-r from-primary-main via-secondary-main to-accent-main bg-clip-text text-transparent">
              Ambitious Minds
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-muted-main max-w-2xl font-medium leading-relaxed font-sans tracking-wide"
          >
            MQBoysPG offers modern, secure co-living spaces tailored for students and professionals. Equipped with high-speed internet, premium food, laundry, and round-the-clock wardens.
          </motion.p>

          {/* Typing Animation Line */}
          <div className="h-6 flex items-center justify-center lg:justify-start">
            <p className="text-sm font-outfit font-bold text-secondary-main tracking-wider uppercase">
              {typedText}
              <span className="inline-block w-1.5 h-4 ml-1 bg-secondary-main animate-ping" />
            </p>
          </div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <a
              href="#rooms"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 btn-premium text-xs uppercase font-extrabold tracking-widest rounded-xl shadow-xl shadow-primary-main/20 hover:shadow-primary-main/30 hover:translate-y-[-2px] transition-all duration-300 cursor-pointer"
            >
              Scroll Down to Book
              <ArrowRight size={16} />
            </a>

            <a
              href="#facilities"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-card-main border border-border-main hover:border-primary-main text-text-main text-xs uppercase font-extrabold tracking-widest rounded-xl hover:translate-y-[-2px] transition-all duration-300"
            >
              Explore Amenities
              <Compass size={16} />
            </a>
          </motion.div>
        </motion.div>

        {/* Hero Right Visuals: Subtle Floating Hostel Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="lg:col-span-5 flex items-center justify-center relative"
        >
          {/* Main Floating Container */}
          <motion.div
            animate={{ y: [0, -18, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            className="relative w-full aspect-square max-w-[420px] bg-gradient-to-tr from-primary-main/5 via-secondary-main/10 to-accent-main/5 rounded-full flex items-center justify-center p-6 border border-border-main/50 shadow-2xl dark:shadow-none"
          >
            {/* SVG Handcrafted Building Illustration */}
            <svg
              viewBox="0 0 400 400"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full text-primary-main dark:text-blue-500 drop-shadow-2xl"
            >
              {/* Back Circle Graphic */}
              <circle cx="200" cy="200" r="130" fill="url(#sunGradient)" className="opacity-70 dark:opacity-30" />
              
              {/* Building Base & Shadow */}
              <path d="M120 300 H280 V310 H120 Z" fill="#E5E7EB" className="dark:fill-slate-800" />
              <path d="M110 310 H290 V315 H110 Z" fill="#D1D5DB" className="dark:fill-slate-700" />

              {/* Main Building Structure */}
              <rect x="140" y="120" width="120" height="180" rx="6" fill="url(#buildingBg)" />
              <rect x="140" y="120" width="60" height="180" rx="4" fill="white" opacity="0.08" />

              {/* Balconies & Windows Grid */}
              {/* Row 1 */}
              <rect x="155" y="140" width="26" height="18" rx="2" fill="url(#windowLit)" />
              <rect x="219" y="140" width="26" height="18" rx="2" fill="url(#windowDark)" />
              <path d="M150 162 H186 V164 H150 Z" fill="var(--secondary)" />
              <path d="M214 162 H250 V164 H214 Z" fill="var(--secondary)" />

              {/* Row 2 */}
              <rect x="155" y="180" width="26" height="18" rx="2" fill="url(#windowDark)" />
              <rect x="219" y="180" width="26" height="18" rx="2" fill="url(#windowLit)" />
              <path d="M150 202 H186 V204 H150 Z" fill="var(--secondary)" />
              <path d="M214 202 H250 V204 H214 Z" fill="var(--secondary)" />

              {/* Row 3 */}
              <rect x="155" y="220" width="26" height="18" rx="2" fill="url(#windowLit)" />
              <rect x="219" y="220" width="26" height="18" rx="2" fill="url(#windowLit)" />
              <path d="M150 242 H186 V244 H150 Z" fill="var(--secondary)" />
              <path d="M214 242 H250 V244 H214 Z" fill="var(--secondary)" />

              {/* Entrance Gate */}
              <path d="M185 270 H215 V300 H185 Z" fill="var(--foreground)" className="opacity-90" />
              <circle cx="200" cy="285" r="3" fill="var(--secondary)" />

              {/* Roof Architecture */}
              <path d="M140 120 L200 80 L260 120 Z" fill="url(#roofGradient)" />
              <circle cx="200" cy="95" r="8" fill="var(--primary)" />

              {/* Floating Cloud */}
              <motion.path
                animate={{ x: [-10, 10, -10] }}
                transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
                d="M80 180 C80 170 90 160 100 160 C105 160 110 163 113 167 C117 162 125 160 130 165 C138 165 142 172 140 180 Z"
                fill="white"
                className="opacity-80 dark:fill-slate-700 dark:opacity-40"
              />

              {/* Gradients definitions */}
              <defs>
                <linearGradient id="sunGradient" x1="200" y1="70" x2="200" y2="330" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="var(--secondary)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="buildingBg" x1="200" y1="120" x2="200" y2="300" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="var(--foreground)" />
                </linearGradient>
                <linearGradient id="windowLit" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--secondary)" />
                  <stop offset="100%" stopColor="var(--primary)" />
                </linearGradient>
                <linearGradient id="windowDark" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--border)" />
                  <stop offset="100%" stopColor="var(--muted)" />
                </linearGradient>
                <linearGradient id="roofGradient" x1="200" y1="80" x2="200" y2="120" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="var(--secondary)" />
                  <stop offset="100%" stopColor="var(--primary)" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
