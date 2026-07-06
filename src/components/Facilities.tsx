"use client";

import React from "react";
import { 
  Wifi, 
  Wind, 
  Video, 
  Droplet, 
  WashingMachine, 
  Dumbbell, 
  Flame, 
  Utensils,
  Bath,
  Sparkles
} from "lucide-react";
import { motion, Variants } from "framer-motion";

interface Facility {
  name: string;
  description: string;
  icon: React.ComponentType<any>;
}

const FACILITIES_LIST: Facility[] = [
  {
    name: "High-Speed Wi-Fi",
    description: "200 Mbps fiber internet with seamless coverage across all rooms and study lounges.",
    icon: Wifi,
  },
  {
    name: "Air Conditioning (AC)",
    description: "Premium split AC units in all rooms with individual remote control systems.",
    icon: Wind,
  },
  {
    name: "24/7 CCTV Security",
    description: "Continuous smart security monitoring in entry points, corridors, and communal zones.",
    icon: Video,
  },
  {
    name: "RO Purified Water",
    description: "High-grade water purification system providing fresh drinking water 24/7.",
    icon: Droplet,
  },
  {
    name: "Attached Washrooms",
    description: "Private, clean, and modern attached bathrooms with premium fittings and mirrors.",
    icon: Bath,
  },
  {
    name: "Modern Gymnasium",
    description: "Dedicated fitness area with dumbbells, treadmill, and workout space.",
    icon: Dumbbell,
  },
  {
    name: "24/7 Hot Water",
    description: "High-efficiency geysers in all bathrooms for constant hot water supply.",
    icon: Flame,
  },
  {
    name: "Spacious Dining Mess",
    description: "Clean, hygienic community mess serving 3 fresh home-style meals daily.",
    icon: Utensils,
  },
  {
    name: "Common Laundry Zone",
    description: "Common laundry space with fully-automatic washing machines and drying areas.",
    icon: WashingMachine,
  },
];

const cardVariants: Variants = {
  initial: { opacity: 0, y: 30 },
  animate: (idx: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: idx * 0.05, ease: "easeOut" }
  }),
  hover: {
    y: -8,
    scale: 1.02,
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)",
    transition: { type: "tween", ease: "easeInOut", duration: 0.25 }
  }
};

export default function Facilities() {
  return (
    <section id="facilities" className="py-24 bg-bg-main relative overflow-hidden">
      
      {/* Decorative gradient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary-main/5 dark:bg-primary-main/3 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-main/5 text-xs font-extrabold uppercase tracking-widest text-accent-main">
            <Sparkles size={12} />
            Services
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
            Premium Amenities for Premium Living
          </h2>
          <p className="text-muted-main text-base sm:text-lg leading-relaxed">
            MQBoysPG is loaded with first-class amenities designed to make your student life comfortable and productive.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FACILITIES_LIST.map((facility, idx) => {
            const Icon = facility.icon;
            
            return (
              <motion.div
                key={facility.name}
                custom={idx}
                variants={cardVariants}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true, margin: "-50px" }}
                whileHover="hover"
                className="group p-8 bg-card-main text-text-main rounded-3xl border border-border-main hover:border-primary-main/30 dark:hover:border-primary-main/20 transition-colors duration-250 flex gap-5 cursor-pointer"
              >
                {/* Icon Container */}
                <div className="w-12 h-12 rounded-2xl bg-bg-main text-text-main group-hover:bg-primary-main group-hover:text-white group-hover:scale-110 flex items-center justify-center shrink-0 shadow-sm transition-all duration-300">
                  <Icon size={22} className="stroke-[1.5]" />
                </div>

                {/* Details */}
                <div className="space-y-2">
                  <h4 className="font-poppins font-bold text-base text-text-main group-hover:text-primary-main transition-colors duration-200">
                    {facility.name}
                  </h4>
                  <p className="text-[12px] text-muted-main leading-relaxed font-sans font-medium">
                    {facility.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
