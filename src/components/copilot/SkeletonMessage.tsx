import React from "react";
import { Sparkles } from "lucide-react";

export default function SkeletonMessage() {
  return (
    <div className="flex gap-3 justify-start items-start animate-pulse">
      {/* Icon */}
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-main/60 to-secondary-main/60 text-white flex items-center justify-center shadow-sm shrink-0">
        <Sparkles size={13} className="animate-spin duration-3000" />
      </div>

      {/* Skeleton block container */}
      <div className="bg-card-main border border-border-main rounded-2xl rounded-tl-sm px-4 py-3.5 space-y-2 max-w-[70%] shadow-sm flex-1">
        <div className="h-2.5 bg-border-main rounded-md w-3/4 shimmer" />
        <div className="h-2 bg-border-main rounded-md w-5/6 shimmer" />
        <div className="h-2 bg-border-main rounded-md w-1/2 shimmer" />
      </div>
    </div>
  );
}
