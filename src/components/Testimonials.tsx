"use client";

import React from "react";
import { Star, Quote, MessageSquare } from "lucide-react";

interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  rating: number;
  comment: string;
}

const TESTIMONIALS_LIST: Testimonial[] = [
  {
    name: "Aman Sharma",
    role: "IIT Delhi Student",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "MQBoysPG is by far the best accommodation in the university area. The rooms are clean, the Wi-Fi is super fast for my study sessions, and the food is just like home. Absolutely love the community here!",
  },
  {
    name: "Siddharth Patel",
    role: "Software Engineer at TCS",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "I've been staying here for over a year now. The 100% power backup and CCTV security give me total peace of mind. Daily housekeeping is very professional and the warden is extremely helpful.",
  },
  {
    name: "Rohan Das",
    role: "FMS Delhi MBA Candidate",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "The study area here is exceptionally quiet, which was crucial for my exam preparation. Excellent ventilation in rooms, secure bike parking, and zero utility hassles. 10/10 recommended for students!",
  },
  {
    name: "Vikram Malhotra",
    role: "DTU Delhi Student",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "Excellent laundry services, clean drinking water filters on every floor, and healthy food menu options. Perfect balance between premium comfort and affordable pricing.",
  },
  {
    name: "Aditya Roy",
    role: "UX Designer at Wipro",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "The rooms are highly spacious with premium study furniture. Highly responsive maintenance team. The boys-only PG community vibes are supportive and friendly.",
  },
  {
    name: "Kabir Mehta",
    role: "DU Student",
    avatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "The location is extremely convenient as it is minutes away from the metro station. Raj Kumar warden is very warm and helpful in solving all day-to-day PG needs.",
  }
];

// Duplicate the list to ensure seamless looping without visual gaps
const MARQUEE_TESTIMONIALS = [...TESTIMONIALS_LIST, ...TESTIMONIALS_LIST];

export default function Testimonials() {
  const [reviewsList, setReviewsList] = React.useState<any[]>([]);

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem("mqboyspg_reviews");
      if (stored) {
        const parsed = JSON.parse(stored);
        const approved = parsed.filter((r: any) => r.status === "Approved");
        setReviewsList(approved);
      } else {
        const initial = TESTIMONIALS_LIST.map((t, idx) => ({
          id: `r${idx + 1}`,
          ...t,
          status: "Approved"
        }));
        localStorage.setItem("mqboyspg_reviews", JSON.stringify(initial));
        setReviewsList(initial);
      }
    } catch (e) {
      setReviewsList(TESTIMONIALS_LIST);
    }
  }, []);

  // Duplicate the list to ensure seamless looping without visual gaps
  const marqueeItems = [...reviewsList, ...reviewsList];

  return (
    <section id="testimonials" className="py-24 bg-bg-main border-b border-border-main relative overflow-hidden">
      
      {/* Self-contained keyframe styles for smooth, GPU-accelerated infinite marquee scrolling */}
      <style>{`
        @keyframes marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-marquee-scroll {
          animation: marquee 35s linear infinite;
        }
        .marquee-wrapper:hover .animate-marquee-scroll {
          animation-play-state: paused;
        }
      `}</style>

      {/* Decorative Blur Blobs */}
      <div className="absolute top-1/4 left-0 w-80 h-80 rounded-full bg-primary-main/5 dark:bg-primary-main/2 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-80 h-80 rounded-full bg-secondary-main/5 dark:bg-secondary-main/2 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-main/5 text-xs font-extrabold uppercase tracking-widest text-primary-main">
            <MessageSquare size={12} />
            Reviews
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
            Loved by Hundreds of Residents
          </h2>
          <p className="text-muted-main text-sm sm:text-base max-w-xl mx-auto">
            See what our current and past residents have to say about their co-living experience at MQBoysPG.
          </p>
        </div>
      </div>

      {/* Infinite Scrolling Ticker (Marquee Container) */}
      <div className="marquee-wrapper w-full relative overflow-hidden py-4 flex select-none cursor-pointer">
        
        {/* Fade gradients on left & right edges to soften edges */}
        <div className="absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-bg-main to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-bg-main to-transparent z-10 pointer-events-none" />

        {/* Scrolling flex track */}
        <div className="animate-marquee-scroll flex gap-6 w-max px-3">
          {marqueeItems.map((testimonial, idx) => (
            <div
              key={idx}
              className="w-[320px] sm:w-[380px] p-6 sm:p-8 bg-card-main border border-border-main rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.05)] hover:border-primary-main/30 dark:hover:border-primary-main/20 flex flex-col justify-between transition-all duration-300 relative group shrink-0"
            >
              {/* Soft Quote Icon in top right */}
              <div className="absolute top-6 right-6 text-slate-100 dark:text-slate-800/40 pointer-events-none group-hover:scale-110 transition-transform duration-300">
                <Quote size={32} className="stroke-[3]" />
              </div>

              <div className="space-y-4">
                {/* Stars */}
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-400" />
                  ))}
                </div>

                {/* Testimonial text */}
                <p className="text-xs sm:text-sm text-text-main leading-relaxed font-sans font-medium italic">
                  "{testimonial.comment}"
                </p>
              </div>

              {/* Resident Profile Footer */}
              <div className="flex items-center gap-4 mt-6 pt-4 border-t border-border-main">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-secondary-main p-0.5 shadow-sm">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-full h-full object-cover rounded-full"
                    loading="lazy"
                  />
                </div>
                <div>
                  <h4 className="font-poppins font-bold text-xs sm:text-sm text-text-main">
                    {testimonial.name}
                  </h4>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-main">
                    {testimonial.role}
                  </p>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>

    </section>
  );
}
