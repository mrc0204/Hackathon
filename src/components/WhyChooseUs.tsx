"use client";

import React, { useRef, useState } from "react";
import { ShieldCheck, Bed, Wifi, Utensils, Users, Headphones, CheckCircle2 } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

interface Benefit {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
}

const BENEFITS_LIST: Benefit[] = [
  {
    title: "Safe & Secure",
    description: "24/7 CCTV surveillance, secure access, and a safe environment you can trust.",
    icon: ShieldCheck
  },
  {
    title: "Comfortable Rooms",
    description: "Well-furnished rooms with proper ventilation, cleanliness, and all essential amenities.",
    icon: Bed
  },
  {
    title: "High-Speed Wi-Fi",
    description: "Stay connected with fast and reliable internet for studies, entertainment, and more.",
    icon: Wifi
  },
  {
    title: "Nutritious Food",
    description: "Hygienic and delicious meals prepared with care for your health and energy.",
    icon: Utensils
  },
  {
    title: "Community Vibes",
    description: "A friendly and positive environment that helps you grow, connect, and belong.",
    icon: Users
  },
  {
    title: "24/7 Support",
    description: "Our support team is always available to assist you with anything you need.",
    icon: Headphones
  }
];

// Premium Liquid-Glass Card Component with mouse tilt, dynamic reflection, and brown border
const BenefitCard = ({ benefit }: { benefit: Benefit }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glareX, setGlareX] = useState(50);
  const [glareY, setGlareY] = useState(50);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Disable cursor tilt on mobile/touchscreen devices
    if (window.matchMedia("(pointer: coarse)").matches) return;
    
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Dynamic Tilt: max 6 degrees rotation range
    const rX = -((y / rect.height) - 0.5) * 12;
    const rY = ((x / rect.width) - 0.5) * 12;
    
    // Dynamic Glare / Light spot tracking cursor
    const gX = (x / rect.width) * 100;
    const gY = (y / rect.height) * 100;
    
    setRotateX(rX);
    setRotateY(rY);
    setGlareX(gX);
    setGlareY(gY);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  const Icon = benefit.icon;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: "preserve-3d",
        perspective: 1000,
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
        scale: isHovered ? 1.03 : 1,
        y: isHovered ? -10 : 0,
      }}
      transition={{ 
        type: "spring", 
        stiffness: 150, 
        damping: 18, 
        mass: 0.8 
      }}
      className="group relative w-[380px] sm:w-[420px] p-8 md:p-10 bg-white/20 dark:bg-slate-900/20 backdrop-blur-xl border border-[#a88d6b]/50 dark:border-[#a88d6b]/30 rounded-[36px] flex flex-col items-center text-center cursor-pointer min-h-[300px] shadow-[0_8px_32px_rgba(0,0,0,0.02),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.06),inset_0_2px_4px_rgba(255,255,255,0.5)] overflow-hidden shrink-0"
    >
      {/* Glare/Reflection Layer tracking mouse */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-[36px] z-10"
        style={{
          background: `radial-gradient(circle 220px at ${glareX}% ${glareY}%, rgba(255,255,255,0.22), transparent)`,
          mixBlendMode: "overlay"
        }}
      />
      
      <div className="space-y-5 relative z-20 flex flex-col items-center">
        {/* Centered circular glass icon container with gold/bronze icon */}
        <div className="relative w-20 h-20 mx-auto">
          {/* Circular glass icon container with inner shadow */}
          <div className="w-20 h-20 rounded-full bg-white/40 dark:bg-white/10 border border-white/30 dark:border-white/10 flex items-center justify-center shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.5),0_10px_25px_rgba(0,0,0,0.03)] group-hover:scale-108 transition-transform duration-300">
            <Icon size={28} className="stroke-[1.5] text-[#b4966c]" />
          </div>
        </div>
        
        {/* Typography */}
        <div className="space-y-2.5">
          <h4 className="font-poppins font-bold text-lg tracking-wide text-text-main group-hover:text-[#b4966c] transition-colors duration-200">
            {benefit.title}
          </h4>
          <p className="text-[12px] text-muted-main leading-relaxed font-sans font-medium max-w-[280px] mx-auto">
            {benefit.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default function WhyChooseUs() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track vertical scroll progress of this container
  const { scrollYProgress } = useScroll({
    target: containerRef
  });

  // Transform vertical scroll [0, 1] into horizontal translation [0%, -50%]
  // Perfectly sized to slide 6 enlarged cards horizontally.
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-50%"]);

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-[#fbf8f3] dark:bg-bg-main border-b border-border-main">
      <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
        
        {/* Top-Left Ambient Background Blob */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-primary-main/5 dark:bg-primary-main/2 blur-3xl pointer-events-none" />

        {/* Bottom-Right Ambient Background Blob */}
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-secondary-main/5 dark:bg-secondary-main/2 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 w-full relative z-10 mb-12 shrink-0">
          {/* Section Header */}
          <div className="text-left space-y-4">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#f3ece3] dark:bg-slate-800 text-[10px] font-extrabold uppercase tracking-widest text-[#a88d6b]">
              Why Choose Us
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight mt-3">
              Comfort. Convenience. Community.
            </h2>
            <p className="text-muted-main text-sm sm:text-base leading-relaxed max-w-xl">
              We go beyond just providing rooms. MQBoysPG is built to give you a better living experience every single day.
            </p>
          </div>
        </div>

        {/* Horizontal scrolling carousel with padding aligned to standard containers */}
        <div className="pl-6 sm:pl-8 lg:pl-12 xl:pl-[calc((100vw-1280px)/2+48px)] w-full relative z-10">
          <motion.div style={{ x }} className="flex gap-8 pr-12 w-max">
            {BENEFITS_LIST.map((benefit) => (
              <BenefitCard key={benefit.title} benefit={benefit} />
            ))}
          </motion.div>
        </div>

      </div>
    </section>
  );
}
