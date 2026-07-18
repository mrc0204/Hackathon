import React from "react";
import { 
  BarChart3, 
  Bed, 
  CreditCard, 
  Users, 
  Activity, 
  UserPlus, 
  RefreshCw 
} from "lucide-react";

interface QuickActionsProps {
  onSelectAction: (text: string) => void;
}

const ACTIONS = [
  { text: "Dashboard Summary", icon: BarChart3, color: "text-blue-500" },
  { text: "Vacant Rooms", icon: Bed, color: "text-emerald-500" },
  { text: "Revenue Report", icon: CreditCard, color: "text-purple-500" },
  { text: "Occupancy Summary", icon: Activity, color: "text-amber-500" },
  { text: "List Residents", icon: Users, color: "text-indigo-500" },
  { text: "Add Resident", icon: UserPlus, color: "text-rose-500" },
  { text: "Transfer Room", icon: RefreshCw, color: "text-sky-500" }
];

export default function QuickActions({ onSelectAction }: QuickActionsProps) {
  return (
    <div className="space-y-3.5 animate-in fade-in slide-in-from-bottom-5 duration-300 delay-100">
      <div className="flex items-center justify-between">
        <h5 className="text-[10px] font-extrabold uppercase tracking-wider text-muted-main">
          Suggested Actions
        </h5>
      </div>

      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.text}
              onClick={() => onSelectAction(action.text)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-card-main hover:bg-bg-main border border-border-main text-xs font-bold text-text-main rounded-2xl transition-all hover:-translate-y-0.5 cursor-pointer shadow-sm shadow-black/5"
            >
              <Icon size={12} className={action.color} />
              {action.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
