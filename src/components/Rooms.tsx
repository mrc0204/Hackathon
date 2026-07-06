"use client";

import React from "react";
import { Bed, Info, ArrowRight, Check, Sparkles } from "lucide-react";
import { motion, Variants } from "framer-motion";
import { Room } from "@/lib/db";

interface RoomsProps {
  rooms: Room[];
  onBookClick: (roomId: string) => void;
}

// Parent container variant triggers once at viewport threshold
const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.25, // 250ms delay between cards
    }
  }
};

// Child card variants: start off-screen to the right by 180px with a 0.96 scale and 0 opacity
const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    x: 180,
    scale: 0.96
  },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 1.0, // 1000ms per card for smoother, slower entrance
      ease: [0.22, 1, 0.36, 1] // Apple-style clean, fluid cubic-bezier curve
    }
  }
};

export default function Rooms({ rooms, onBookClick }: RoomsProps) {
  // Helper to format currency
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Helper to get capacity badge
  const getCapacityText = (room: Room) => {
    const shareText = room.roomType === "double" ? "Double Sharing" : room.roomType === "triple" ? "Triple Sharing" : "Four Sharing";
    const acText = room.acType === "ac" ? "AC" : "Non-AC";
    return `${shareText} (${acText})`;
  };

  return (
    <section id="rooms" className="py-24 bg-bg-main border-y border-border-main relative overflow-hidden">
      
      {/* Decorative Blob */}
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary-main/5 dark:bg-primary-main/3 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-main/5 text-xs font-extrabold uppercase tracking-widest text-accent-main">
            <Sparkles size={12} />
            Accommodations
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
            Explore Room Types
          </h2>
          <p className="text-muted-main text-base sm:text-lg leading-relaxed">
            MQBoysPG offers modern sharing solutions designed for comfort, hygiene, and focus.
          </p>
        </div>

        {/* Rooms Grid with staggered container scroll triggers */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.1 }} // Triggers reliably when 10% of container enters viewport
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {rooms.map((room) => {
            const isSoldOut = room.availableRooms === 0;
            
            return (
              <motion.div
                key={room.id}
                variants={cardVariants}
                whileHover={{
                  y: -8,
                  boxShadow: "0 20px 45px -10px rgba(0, 0, 0, 0.06)",
                  transition: { duration: 0.25, ease: "easeInOut" }
                }}
                className="group flex flex-col bg-card-main text-text-main rounded-3xl border border-border-main overflow-hidden cursor-pointer transition-colors duration-300"
              >
                {/* Image Section */}
                <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={room.image}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                  
                  {/* Capacity Badge */}
                  <span className="absolute top-4 left-4 px-3 py-1 bg-slate-900/70 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-widest rounded-full">
                    {getCapacityText(room)}
                  </span>

                  {/* Price Overlay */}
                  <span className="absolute bottom-4 right-4 flex items-center bg-primary-main text-white px-3.5 py-1.5 rounded-2xl text-xs font-black shadow-lg shadow-primary-main/20">
                    ₹{formatPrice(room.price)}/mo
                  </span>
                </div>

                {/* Content Details */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-poppins font-bold text-lg text-text-main group-hover:text-primary-main transition-colors duration-300">
                        {room.name}
                      </h4>
                      
                      {/* Status Badge */}
                      {isSoldOut ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-rose-50 dark:bg-rose-950/30 text-rose-500 border border-rose-100 dark:border-rose-950">
                          Full
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 border border-emerald-100 dark:border-emerald-950">
                          Available
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-muted-main leading-relaxed min-h-[50px]">
                      {room.description}
                    </p>

                    {/* Amenities Icons */}
                    {room.amenities && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {room.amenities.map((amenity) => (
                          <span
                            key={amenity}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-bg-main border border-border-main text-[10px] font-bold text-text-main rounded-lg"
                          >
                            <Check size={10} className="text-accent-main" />
                            {amenity}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {/* Bed availability numbers */}
                    <div className="pt-4 border-t border-border-main flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-muted-main">
                      <span className="flex items-center gap-1">
                        <Bed size={13} />
                        Occupied: <strong className="text-text-main">{room.totalRooms - room.availableRooms} / {room.totalRooms}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <Info size={13} />
                        Vacant Beds: <strong className={isSoldOut ? "text-danger-main" : "text-success-main"}>{room.availableRooms}</strong>
                      </span>
                    </div>

                    {/* CTA Book Bed */}
                    <button
                      onClick={() => onBookClick(room.id)}
                      disabled={isSoldOut}
                      className={`w-full flex items-center justify-center gap-2 py-3.5 text-[11px] font-extrabold uppercase tracking-widest rounded-2xl transition-all duration-300 cursor-pointer ${
                        isSoldOut
                          ? "bg-border-main text-muted-main cursor-not-allowed border border-dashed border-border-main"
                          : "btn-premium text-white shadow-lg shadow-primary-main/10 hover:shadow-primary-main/20"
                      }`}
                    >
                      {isSoldOut ? "Fully Booked" : "Book Bed"}
                      {!isSoldOut && <ArrowRight size={14} />}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
}
