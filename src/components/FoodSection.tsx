"use client";

import React, { useState, useEffect, useRef } from "react";
import { Coffee, Sun, Moon, Sparkles, Check, Flame } from "lucide-react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";

interface Meal {
  title: string;
  time: string;
  items: string[];
  image: string;
  tags: string[];
}

const MEALS_DATA: Record<string, Meal> = {
  breakfast: {
    title: "Fresh Morning Fuel",
    time: "08:00 AM - 10:00 AM",
    items: ["Stuffed Aloo/Pyaaz Paratha", "Fresh Curd & Pickle", "Boiled Eggs / Sprouts", "Tea & Coffee", "Bread Butter Jam"],
    image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80",
    tags: ["Hot & Fresh", "Made to Order", "High Protein"]
  },
  lunch: {
    title: "Nutritious Mid-Day Thali",
    time: "01:00 PM - 03:00 PM",
    items: ["Jeera Rice / Plain Rice", "Tawa Roti / Butter Roti", "Dal Fry / Dal Tadka", "Seasonal Dry Veg (Aloo Gobhi/Bhindi)", "Fresh Salad, Raita & Papad"],
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
    tags: ["Balanced Diet", "Unlimited Refills", "Light & Healthy"]
  },
  dinner: {
    title: "Satisfying Evening Dinner",
    time: "08:00 PM - 10:00 PM",
    items: ["Kadhai Paneer / Mix Veg", "Butter Roti / Laccha Paratha", "Dal Makhani / Panchmel Dal", "Veg Pulao / Matar Pulao", "Sweet/Dessert (Gulab Jamun/Kheer)"],
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80",
    tags: ["Rich & Homely", "Hygienically Cooked", "Warm Dessert"]
  },
  specials: {
    title: "Weekend Feast Specials",
    time: "Sunday Dinner 08:30 PM",
    items: ["Shahi Paneer / Paneer Tikka", "Premium Veg Dum Biryani", "Butter Garlic Naan", "Special Veg Raita", "Ice Cream / Custard Dessert"],
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80",
    tags: ["Feast Mode", "Chef's Special", "Student Favorites"]
  }
};

const ORBIT_ITEMS = [
  { emoji: "🍳", name: "Breakfast Eggs" },
  { emoji: "🍛", name: "Lunch Thali" },
  { emoji: "🍕", name: "Dinner Treat" },
  { emoji: "🍉", name: "Weekend Feast" },
];

export default function FoodSection() {
  const [activeTab, setActiveTab] = useState<string>("breakfast");
  const meal = MEALS_DATA[activeTab];

  const sectionRef = useRef<HTMLDivElement>(null);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [disablePinning, setDisablePinning] = useState(false);
  
  // Responsive enlarged radii and diagonal rotation angles
  const [dimensions, setDimensions] = useState({ rx: 690, ry: 145, tiltRad: -0.436 });

  // Scroll Progress Tracking
  const { scrollYProgress } = useScroll({
    target: disablePinning ? undefined : sectionRef,
    offset: ["start start", "end end"]
  });

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setDimensions({ rx: 220, ry: 55, tiltRad: -0.26 }); // ~15 deg tilt
      } else if (window.innerWidth < 1024) {
        setDimensions({ rx: 420, ry: 85, tiltRad: -0.35 }); // ~20 deg tilt
      } else {
        setDimensions({ rx: 690, ry: 145, tiltRad: -0.436 }); // ~25 deg tilt (Enlarged Diagonal Orbit)
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Monitor scroll progress to set completed status
  useEffect(() => {
    if (disablePinning) return;
    
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      if (latest >= 0.985 && !hasCompleted) {
        setHasCompleted(true);
      }
    });
    return () => unsubscribe();
  }, [scrollYProgress, hasCompleted, disablePinning]);

  // Monitor window scroll to disable pinning once the section leaves viewport after completion
  useEffect(() => {
    if (!hasCompleted || disablePinning) return;

    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      
      // If fully scrolled out of view, collapse the pinning wrapper
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setDisablePinning(true);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Check once immediately
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasCompleted, disablePinning]);

  // Map scroll progress to angle (completes 1/2 revolution at 0.70 progress, then locks for remaining 30%)
  const angle = useTransform(
    scrollYProgress,
    [0, 0.7, 1],
    [0, Math.PI, Math.PI]
  );

  // Fade out emojis after revolution completes (0.70 → 0.88 scroll progress)
  const emojiFadeOut = useTransform(
    scrollYProgress,
    [0, 0.68, 0.88, 1],
    [1, 1, 0, 0]
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes float-gentle {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-7px) rotate(3deg); }
        }
        .float-capsule {
          animation: float-gentle 4.5s ease-in-out infinite;
        }
      `}} />

      <div 
        ref={sectionRef} 
        className={disablePinning ? "relative w-full" : "relative w-full h-[270vh]"}
      >
        <div 
          className={
            disablePinning 
              ? "relative py-24 bg-bg-main border-b border-border-main" 
              : "sticky top-0 h-screen overflow-hidden flex items-center justify-center bg-bg-main border-b border-border-main"
          }
        >
          {/* Decorative Blob */}
          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 rounded-full bg-secondary-main/5 dark:bg-secondary-main/3 blur-3xl pointer-events-none z-0" />

          {/* 3D Diagonal Emojis Orbit Container (Elevated to z-20 to overlay cards and text content completely) */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 z-20 pointer-events-none">
            {ORBIT_ITEMS.map((item, i) => {
              const angleOffset = (i * 2 * Math.PI) / ORBIT_ITEMS.length;

              // Diagonal Ellipse coordinates calculation inside useTransform for optimized 60fps rendering
              const xVal = useTransform(angle, (latestAngle) => {
                const currentAngle = (disablePinning ? Math.PI * 2 : latestAngle) + angleOffset;
                const bx = Math.sin(currentAngle) * dimensions.rx;
                const by = Math.cos(currentAngle) * dimensions.ry;
                // Rotate coordinate grid diagonally
                return bx * Math.cos(dimensions.tiltRad) - by * Math.sin(dimensions.tiltRad);
              });

              const yVal = useTransform(angle, (latestAngle) => {
                const currentAngle = (disablePinning ? Math.PI * 2 : latestAngle) + angleOffset;
                const bx = Math.sin(currentAngle) * dimensions.rx;
                const by = Math.cos(currentAngle) * dimensions.ry;
                // Rotate coordinate grid diagonally
                return bx * Math.sin(dimensions.tiltRad) + by * Math.cos(dimensions.tiltRad);
              });

              // Depth mapping (since parent is z-20, all emojis render in front of z-10 cards, z-index handles overlap between emojis)
              const zIndexVal = useTransform(angle, (latestAngle) => {
                const currentAngle = (disablePinning ? Math.PI * 2 : latestAngle) + angleOffset;
                const depth = Math.cos(currentAngle);
                return Math.round((depth + 1) * 10) + 1; // zIndex 1 to 21 relative to parent z-20
              });

              const scaleVal = useTransform(angle, (latestAngle) => {
                const currentAngle = (disablePinning ? Math.PI * 2 : latestAngle) + angleOffset;
                const depth = Math.cos(currentAngle);
                return 0.76 + (depth + 1) * 0.22; // scale 0.76x to 1.2x
              });

              // Depth-based opacity (0.35 to 0.99)
              const depthOpacity = useTransform(angle, (latestAngle) => {
                const currentAngle = (disablePinning ? Math.PI * 2 : latestAngle) + angleOffset;
                const depth = Math.cos(currentAngle);
                return 0.35 + (depth + 1) * 0.32;
              });

              // Combine depth opacity with fade-out after revolution
              const opacityVal = useTransform(
                [depthOpacity, emojiFadeOut],
                ([dOpacity, fade]: number[]) => (disablePinning ? 0 : dOpacity * fade)
              );

              const blurVal = useTransform(angle, (latestAngle) => {
                const currentAngle = (disablePinning ? Math.PI * 2 : latestAngle) + angleOffset;
                const depth = Math.cos(currentAngle);
                return (1 - depth) * 1.5; // blur up to 3px for items at the back
              });

              const filterVal = useTransform(blurVal, (b) => `blur(${b}px)`);

              return (
                <motion.div
                  key={item.name}
                  style={{
                    x: xVal,
                    y: yVal,
                    zIndex: zIndexVal,
                    scale: scaleVal,
                    opacity: opacityVal,
                    filter: filterVal,
                  }}
                  className="absolute w-14 h-14 sm:w-18 sm:h-18 flex items-center justify-center rounded-full bg-card-main/80 dark:bg-card-main/70 backdrop-blur-md border border-[#a88d6b]/20 dark:border-white/10 shadow-[0_8px_20px_rgba(0,0,0,0.06),inset_0_1.5px_2px_rgba(255,255,255,0.12)] pointer-events-auto"
                >
                  {/* Glass Top Reflection Glare */}
                  <div className="absolute inset-x-2.5 top-0.5 h-[5px] bg-white/15 rounded-full filter blur-[0.5px]" />
                  
                  {/* Floating Emoji */}
                  <span 
                    className="text-xl sm:text-2.5xl select-none float-capsule"
                    style={{ animationDelay: `${i * 0.4}s` }}
                  >
                    {item.emoji}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Main Section Content Wrapper (Set to z-10 for standard page layout context) */}
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative w-full z-10">
            
            {/* Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-main/5 text-xs font-extrabold uppercase tracking-widest text-secondary-main">
                <Flame size={12} />
                Mess & Dining
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
                Healthy Home-Style Food Served Every Day
              </h2>
              <p className="text-muted-main text-base sm:text-lg uppercase font-bold tracking-widest text-xs flex justify-center items-center gap-2">
                <span>Fresh</span> • <span>Hygienic</span> • <span>Nutritious</span>
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left Side: Tabs Selection & Info */}
              <div className="lg:col-span-5 space-y-8">
                <div className="flex flex-col gap-3">
                  {[
                    { id: "breakfast", label: "Breakfast", icon: Coffee },
                    { id: "lunch", label: "Lunch", icon: Sun },
                    { id: "dinner", label: "Dinner", icon: Moon },
                    { id: "specials", label: "Weekend Specials", icon: Sparkles },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center justify-between p-5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                          isActive
                            ? "bg-card-main border-secondary-main text-text-main shadow-[0_10px_35px_rgba(197,160,89,0.05)] translate-x-2"
                            : "bg-transparent border-border-main text-muted-main hover:bg-card-main/60"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                            isActive 
                              ? "bg-secondary-main text-white" 
                              : "bg-bg-main text-muted-main"
                          }`}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <span className="block text-xs font-extrabold uppercase tracking-widest text-muted-main">Meal Category</span>
                            <span className="font-poppins font-bold text-sm tracking-wide">{tab.label}</span>
                          </div>
                        </div>
                        {isActive && (
                          <div className="w-2.5 h-2.5 rounded-full bg-secondary-main" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Hygiene commitment card */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-gradient-to-tr from-slate-950 to-slate-900 text-white rounded-3xl p-6.5 border border-slate-900 shadow-xl space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <span className="px-3.5 py-1 bg-secondary-main text-white text-[9px] font-extrabold uppercase tracking-widest rounded-full">
                      Homemade Badge
                    </span>
                    <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                      ✓ FSSAI Standard
                    </span>
                  </div>
                  <p className="text-sm font-sans font-bold leading-relaxed italic opacity-95">
                    "We never compromise on food quality or hygiene."
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">
                    Our kitchen is cleaned daily, ingredients are sourced fresh every morning, and meals are prepared by professional cooks who understand student preferences.
                  </p>
                </motion.div>
              </div>

              {/* Right Side: Tab Contents with AnimatePresence */}
              <div className="lg:col-span-7 h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                    className="bg-card-main border border-border-main rounded-3xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.02)] flex flex-col md:flex-row h-full min-h-[420px]"
                  >
                    {/* Image side */}
                    <div className="md:w-5/12 h-64 md:h-auto relative bg-slate-100 overflow-hidden shrink-0">
                      <img
                        src={meal.image}
                        alt={meal.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-white/5" />
                      
                      {/* Time Overlay */}
                      <span className="absolute bottom-6 left-6 md:hidden px-3.5 py-1.5 bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase tracking-widest rounded-xl">
                        {meal.time}
                      </span>
                    </div>

                    {/* Content details side */}
                    <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        {/* Time (Desktop Only) */}
                        <span className="hidden md:inline-flex px-3.5 py-1.5 bg-bg-main text-text-main text-[10px] font-extrabold uppercase tracking-widest rounded-xl">
                          {meal.time}
                        </span>
                        <h3 className="font-poppins font-black text-2xl text-text-main">
                          {meal.title}
                        </h3>
                        
                        {/* Items List */}
                        <ul className="space-y-3 pt-2">
                          {meal.items.map((item) => (
                            <li key={item} className="flex items-center gap-3 text-sm text-text-main font-sans font-semibold">
                              <div className="w-5 h-5 rounded-full bg-secondary-main/10 text-secondary-main flex items-center justify-center shrink-0">
                                <Check size={11} className="stroke-[3]" />
                              </div>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Micro tags */}
                      <div className="flex flex-wrap gap-2 pt-4 border-t border-border-main">
                        {meal.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 bg-bg-main text-muted-main text-[10px] font-extrabold uppercase tracking-wider rounded-lg border border-border-main"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
