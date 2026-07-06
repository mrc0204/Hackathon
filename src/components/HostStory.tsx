"use client";

import React from "react";
import { Award, Compass, Eye, Heart, HeartHandshake } from "lucide-react";
import { motion } from "framer-motion";

export default function HostStory() {
  return (
    <section id="host" className="py-24 bg-bg-main relative overflow-hidden">
      
      {/* Decorative Blur Blob */}
      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] rounded-full bg-primary-main/5 dark:bg-primary-main/2 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          {/* Left Column: Portrait & Blockquote */}
          <div className="lg:col-span-5 relative flex flex-col items-center lg:items-start space-y-6">
            
            {/* Host Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative w-80 h-96 sm:w-96 sm:h-[440px] rounded-3xl bg-slate-100 overflow-hidden shadow-xl border border-border-main"
            >
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80"
                alt="Rajesh Kumar"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent" />
              
              {/* Overlay Badge */}
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-secondary-main">Founder & Warden</span>
                <h3 className="text-xl font-black">Rajesh Kumar</h3>
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Award size={13} className="text-secondary-main" />
                  12+ Years Co-Living Experience
                </p>
              </div>
            </motion.div>

            {/* Blockquote Quote */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="w-full max-w-sm border-l-4 border-secondary-main pl-5 py-2.5 bg-card-main rounded-r-2xl pr-4 border border-y-border-main border-r-border-main"
            >
              <p className="text-sm font-sans font-bold leading-relaxed italic text-text-main">
                "This PG isn't just a business—it's a home away from home for every student."
              </p>
            </motion.div>
          </div>

          {/* Right Column: Host message & Pillars */}
          <div className="lg:col-span-7 space-y-10">
            {/* Header */}
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-main/5 text-xs font-extrabold uppercase tracking-widest text-primary-main">
                <HeartHandshake size={12} />
                Meet Your Host
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
                Dedicated to Your Comfort
              </h2>
            </div>

            {/* Core Story Message */}
            <p className="text-muted-main text-sm sm:text-base leading-relaxed font-sans font-medium">
              Hello, I am Rajesh Kumar. Having hosted thousands of young students and young professionals over the last decade, I understand the challenges of moving away from family. My team and I are dedicated to providing a secure, supportive environment where you can focus on building your future.
            </p>

            {/* Signature Section */}
            <div className="flex flex-col gap-1 items-start">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-muted-main" style={{ fontFamily: "BrooklynFree, cursive" }}>Warden Signature</span>
              {/* Handcrafted SVG Signature */}
              <svg viewBox="0 0 160 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-36 h-14 text-text-main">
                <path d="M10 35 C 20 20, 30 10, 40 30 C 45 40, 50 15, 55 25 C 60 35, 65 30, 70 20 C 80 15, 90 25, 95 35 C 100 45, 110 20, 115 25 C 120 30, 125 35, 135 25 M110 32 L140 28" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="opacity-80"
                />
              </svg>
            </div>

            {/* Core Pillars: Mission, Vision, Values */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-border-main">
              {/* Mission */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-primary-main">
                  <Compass size={18} />
                  <h4 className="font-bold text-sm text-text-main">Our Mission</h4>
                </div>
                <p className="text-[11px] text-muted-main leading-relaxed font-medium">
                  Provide fully-managed, high-hygiene co-living setups where boys can flourish.
                </p>
              </div>

              {/* Vision */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-secondary-main">
                  <Eye size={18} />
                  <h4 className="font-bold text-sm text-text-main">Our Vision</h4>
                </div>
                <p className="text-[11px] text-muted-main leading-relaxed font-medium">
                  Set the absolute standard in affordable premium student housing across the region.
                </p>
              </div>

              {/* Values */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-accent-main">
                  <Heart size={18} />
                  <h4 className="font-bold text-sm text-text-main">Our Values</h4>
                </div>
                <p className="text-[11px] text-muted-main leading-relaxed font-medium">
                  Operate with complete integrity, empathy, reliability, and warm hospitality.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
