"use client";

import React, { useState } from "react";
import { Maximize2, X, ChevronLeft, ChevronRight, Camera, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { GalleryImage } from "@/lib/db";

interface GalleryProps {
  gallery: GalleryImage[];
}

export default function Gallery({ gallery }: GalleryProps) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Derive unique categories from gallery data
  const filters = [
    { name: "All Spaces", id: "all" },
    { name: "Sharing Rooms", id: "rooms" },
    { name: "Attached Bath", id: "bathrooms" },
    { name: "Quiet Study", id: "study area" },
    { name: "Mess & Dining", id: "mess" },
    { name: "Laundry", id: "laundry" },
    { name: "Reception Lobby", id: "reception" },
    { name: "Secure Parking", id: "parking" },
  ];

  // Filter gallery items
  const filteredItems = activeFilter === "all"
    ? gallery
    : gallery.filter(item => item.category.toLowerCase() === activeFilter.toLowerCase());

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    setLightboxIndex(prev => (prev !== null && prev > 0 ? prev - 1 : filteredItems.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    setLightboxIndex(prev => (prev !== null && prev < filteredItems.length - 1 ? prev + 1 : 0));
  };

  return (
    <section id="gallery" className="py-24 bg-bg-main relative overflow-hidden">
      
      {/* Decorative Blob */}
      <div className="absolute top-0 right-1/4 w-80 h-80 rounded-full bg-blue-50 blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-main/5 text-xs font-extrabold uppercase tracking-widest text-primary-main">
            <Camera size={12} />
            Visual Tour
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
            Photo Gallery
          </h2>
          <p className="text-muted-main text-base sm:text-lg leading-relaxed">
            Take a visual walkthrough of our premium accommodations, modern study rooms, and hygienic mess area.
          </p>
        </div>

        {/* Filter Tab Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                activeFilter === filter.id
                  ? "bg-primary-main text-white shadow-md shadow-primary-main/15"
                  : "bg-bg-main border border-border-main text-text-main hover:bg-card-main"
              }`}
            >
              {filter.name}
            </button>
          ))}
        </div>

        {/* Uniform Grid Layout */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.35 }}
                className="group relative rounded-3xl border border-border-main overflow-hidden bg-border-main cursor-pointer shadow-sm hover:shadow-[0_20px_45px_rgba(0,0,0,0.06)] dark:hover:shadow-none transition-all duration-500"
                onClick={() => setLightboxIndex(idx)}
              >
                {/* Fixed aspect ratio for uniform aesthetic */}
                <div className="relative w-full aspect-[4/3]">
                  <img
                    src={item.url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                    loading="lazy"
                  />
                  
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                    <div className="flex justify-between items-center text-white">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-extrabold text-accent-main">
                          <Sparkles size={8} />
                          {item.category}
                        </span>
                        <h4 className="text-sm font-poppins font-bold truncate max-w-[170px]">
                          {item.title}
                        </h4>
                      </div>
                      <div className="p-2 rounded-xl bg-white/20 backdrop-blur-md hover:bg-white/30 transition-colors">
                        <Maximize2 size={14} />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Lightbox Popout */}
        <AnimatePresence>
          {lightboxIndex !== null && (
            <div 
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-6"
              onClick={() => setLightboxIndex(null)}
            >
              {/* Close button */}
              <button
                onClick={() => setLightboxIndex(null)}
                className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer focus:outline-none"
              >
                <X size={22} />
              </button>

              {/* Prev Button */}
              <button
                onClick={handlePrev}
                className="absolute left-6 p-4.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer focus:outline-none"
              >
                <ChevronLeft size={22} />
              </button>

              {/* Active Image Box */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-4xl max-h-[80vh] flex flex-col items-center gap-4"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={filteredItems[lightboxIndex].url}
                  alt={filteredItems[lightboxIndex].title}
                  className="max-w-full max-h-[72vh] rounded-3xl object-contain shadow-2xl border border-white/10"
                />
                <div className="text-center text-white space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-extrabold text-accent-main">
                    {filteredItems[lightboxIndex].category}
                  </span>
                  <h3 className="text-lg font-poppins font-bold">
                    {filteredItems[lightboxIndex].title}
                  </h3>
                </div>
              </motion.div>

              {/* Next Button */}
              <button
                onClick={handleNext}
                className="absolute right-6 p-4.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer focus:outline-none"
              >
                <ChevronRight size={22} />
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
