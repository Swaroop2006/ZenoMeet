"use client";

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { format } from "date-fns";
import humanizeDuration from "humanize-duration";
import {
  CircleCheckIcon,
  CircleXIcon,
  ClockArrowUpIcon,
  ClockFadingIcon,
  CornerDownRightIcon,
  LoaderIcon,
  CalendarIcon,
  UsersIcon,
  PlayIcon,
  PauseIcon,
  CheckCircle2Icon,
  XCircleIcon,
  Clock3Icon,
  SparklesIcon,
  TrendingUpIcon,
  Zap,
  Activity,
  Award,
  Star,
  Flame,
  Target,
  Brain,
  Rocket,
  Crown,
  Globe,
  Shield,
  Diamond,
  Video,
  Mic,
  MicOff,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MeetingGetMany } from "../../types";
import { Badge } from "@/components/ui/badge";
import { GeneratedAvatar } from "@/components/generated-avatar";

function formatDuration(seconds: number) {
  return humanizeDuration(seconds * 1000, {
    largest: 2,
    units: ["h", "m", "s"],
    round: true,
    spacer: " ",
    delimiter: " ",
  });
}

function formatRelativeTime(date: Date) {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

// Premium status configuration with dark mode support
const statusConfig = {
  upcoming: {
    icon: Rocket,
    label: "Scheduled",
    theme: "cosmic",
    colors: "bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-fuchsia-500/10 dark:from-violet-500/20 dark:via-purple-500/10 dark:to-fuchsia-500/20 text-violet-800 dark:text-violet-200 border-violet-300/30 dark:border-violet-600/30 shadow-2xl shadow-violet-500/20 dark:shadow-violet-400/30 backdrop-blur-sm",
    iconColors: "text-violet-600 dark:text-violet-400 drop-shadow-sm",
    glow: "shadow-violet-400/30 dark:shadow-violet-300/40",
    particle: "bg-violet-400 dark:bg-violet-300",
  },
  active: {
    icon: Zap,
    label: "Live Now",
    theme: "neon",
    colors: "bg-gradient-to-br from-emerald-400/15 via-green-400/10 to-teal-400/15 dark:from-emerald-400/25 dark:via-green-400/15 dark:to-teal-400/25 text-emerald-800 dark:text-emerald-200 border-emerald-400/40 dark:border-emerald-500/40 shadow-2xl shadow-emerald-500/25 dark:shadow-emerald-400/35 backdrop-blur-sm",
    iconColors: "text-emerald-600 dark:text-emerald-400 drop-shadow-lg",
    glow: "shadow-emerald-400/40 dark:shadow-emerald-300/50",
    particle: "bg-emerald-400 dark:bg-emerald-300",
  },
  completed: {
    icon: Crown,
    label: "Completed",
    theme: "golden",
    colors: "bg-gradient-to-br from-amber-400/15 via-yellow-400/10 to-orange-400/15 dark:from-amber-400/25 dark:via-yellow-400/15 dark:to-orange-400/25 text-amber-800 dark:text-amber-200 border-amber-400/40 dark:border-amber-500/40 shadow-2xl shadow-amber-500/25 dark:shadow-amber-400/35 backdrop-blur-sm",
    iconColors: "text-amber-600 dark:text-amber-400 drop-shadow-lg",
    glow: "shadow-amber-400/40 dark:shadow-amber-300/50",
    particle: "bg-amber-400 dark:bg-amber-300",
  },
  processing: {
    icon: Brain,
    label: "Processing",
    theme: "cyber",
    colors: "bg-gradient-to-br from-cyan-400/15 via-blue-400/10 to-indigo-400/15 dark:from-cyan-400/25 dark:via-blue-400/15 dark:to-indigo-400/25 text-cyan-800 dark:text-cyan-200 border-cyan-400/40 dark:border-cyan-500/40 shadow-2xl shadow-cyan-500/25 dark:shadow-cyan-400/35 backdrop-blur-sm",
    iconColors: "text-cyan-600 dark:text-cyan-400 drop-shadow-lg",
    glow: "shadow-cyan-400/40 dark:shadow-cyan-300/50",
    particle: "bg-cyan-400 dark:bg-cyan-300",
  },
  cancelled: {
    icon: Shield,
    label: "Cancelled",
    theme: "crimson",
    colors: "bg-gradient-to-br from-red-400/15 via-rose-400/10 to-pink-400/15 dark:from-red-400/25 dark:via-rose-400/15 dark:to-pink-400/25 text-red-800 dark:text-red-200 border-red-400/40 dark:border-red-500/40 shadow-2xl shadow-red-500/25 dark:shadow-red-400/35 backdrop-blur-sm",
    iconColors: "text-red-600 dark:text-red-400 drop-shadow-lg",
    glow: "shadow-red-400/40 dark:shadow-red-300/50",
    particle: "bg-red-400 dark:bg-red-300",
  },
};

// Premium engagement tiers with dark mode
const getEngagementTier = (duration: number) => {
  if (duration > 7200) return { tier: "legendary", icon: Diamond, color: "from-purple-600 to-pink-600 dark:from-purple-500 dark:to-pink-500", label: "Legendary", glow: "shadow-purple-500/50 dark:shadow-purple-400/60" };
  if (duration > 3600) return { tier: "epic", icon: Crown, color: "from-yellow-500 to-orange-500 dark:from-yellow-400 dark:to-orange-400", label: "Epic Session", glow: "shadow-yellow-500/50 dark:shadow-yellow-400/60" };
  if (duration > 1800) return { tier: "premium", icon: Star, color: "from-blue-500 to-cyan-500 dark:from-blue-400 dark:to-cyan-400", label: "Premium", glow: "shadow-blue-500/50 dark:shadow-blue-400/60" };
  if (duration > 900) return { tier: "quality", icon: Award, color: "from-green-500 to-emerald-500 dark:from-green-400 dark:to-emerald-400", label: "Quality", glow: "shadow-green-500/50 dark:shadow-green-400/60" };
  return { tier: "standard", icon: Target, color: "from-gray-500 to-slate-500 dark:from-gray-400 dark:to-slate-400", label: "Standard", glow: "shadow-gray-500/50 dark:shadow-gray-400/60" };
};

export const columns: ColumnDef<MeetingGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: () => (
      <div className="flex items-center gap-2 font-bold text-foreground">
        <Globe className="size-4 text-indigo-600 dark:text-indigo-400" />
        Meeting Intelligence
      </div>
    ),
    cell: ({ row }) => {
      const config = statusConfig[row.original.status as keyof typeof statusConfig];
      
      return (
        <div className="group relative">
          {/* Animated background glow */}
          <div className={cn(
            "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 blur-xl",
            config.glow
          )} />
          
          <div className="relative bg-card/80 dark:bg-slate-800/80 backdrop-blur-sm border border-border rounded-2xl p-4 transition-all duration-500 group-hover:scale-[1.02] group-hover:shadow-2xl group-hover:bg-card dark:group-hover:bg-slate-800">
            <div className="flex items-start gap-4">
              {/* Revolutionary Avatar with Status Ring */}
              <div className="relative flex-shrink-0">
                <div className={cn(
                  "absolute -inset-1 rounded-full transition-all duration-700",
                  row.original.status === "active" ? "bg-gradient-to-r from-emerald-400 to-teal-400 animate-pulse" : "bg-gradient-to-r from-muted to-muted-foreground/20"
                )}>
                  <div className="absolute inset-0 rounded-full animate-spin-slow bg-gradient-to-r from-transparent via-white/20 dark:via-white/10 to-transparent" />
                </div>
                
                <GeneratedAvatar
                  variant="botttsNeutral"
                  seed={row.original.agent.name}
                  className="relative size-12 border-3 border-background dark:border-slate-800 shadow-xl rounded-full ring-2 ring-background/50 dark:ring-slate-800/50"
                />
                
                {/* Live pulse indicator */}
                {row.original.status === "active" && (
                  <div className="absolute -top-1 -right-1 size-5">
                    <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-75" />
                    <div className="relative size-full bg-emerald-500 rounded-full border-2 border-background dark:border-slate-800 shadow-lg flex items-center justify-center">
                      <div className="size-2 bg-white rounded-full animate-pulse" />
                    </div>
                  </div>
                )}
                
                {/* Status particles */}
                <div className="absolute -inset-2 pointer-events-none">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        "absolute size-1 rounded-full animate-float opacity-60",
                        config.particle
                      )}
                      style={{
                        left: `${20 + i * 25}%`,
                        top: `${10 + i * 20}%`,
                        animationDelay: `${i * 0.5}s`,
                        animationDuration: `${3 + i}s`,
                      }}
                    />
                  ))}
                </div>
              </div>
              
              {/* Content */}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-foreground capitalize leading-tight truncate group-hover:text-indigo-800 dark:group-hover:text-indigo-300 transition-colors">
                    {row.original.name}
                  </h3>
                  <div className="flex-shrink-0">
                    <Flame className="size-4 text-orange-500 animate-pulse" />
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-full border border-indigo-200/50 dark:border-indigo-700/50">
                    <Brain className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span className="font-semibold text-indigo-800 dark:text-indigo-200 capitalize truncate max-w-[120px]">
                      {row.original.agent.name}
                    </span>
                  </div>
                  
                  {row.original.startedAt && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-muted/50 to-muted/30 dark:from-muted/30 dark:to-muted/20 rounded-full border border-border/50">
                      <CalendarIcon className="size-3.5 text-muted-foreground" />
                      <span className="font-medium text-muted-foreground">
                        {format(row.original.startedAt, "MMM d")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: () => (
      <div className="flex items-center gap-2 font-bold text-foreground">
        <Activity className="size-4 text-emerald-600 dark:text-emerald-400" />
        Live Status
      </div>
    ),
    cell: ({ row }) => {
      const config = statusConfig[row.original.status as keyof typeof statusConfig];
      const Icon = config.icon;

      return (
        <div className="space-y-3">
          {/* Revolutionary Status Badge */}
          <div className="relative group">
            <div className={cn(
              "absolute -inset-1 rounded-2xl blur opacity-25 group-hover:opacity-75 transition-all duration-500",
              config.glow
            )} />
            
            <Badge
              variant="outline"
              className={cn(
                "relative font-bold px-4 py-2.5 text-sm border-2 transition-all duration-500 group-hover:scale-110 group-hover:-translate-y-1",
                config.colors
              )}>
              <Icon
                className={cn(
                  "size-5 mr-3",
                  config.iconColors,
                  row.original.status === "processing" && "animate-spin",
                  row.original.status === "active" && "animate-bounce"
                )}
              />
              <span className="font-bold tracking-wide">{config.label}</span>
              
              {/* Premium sparkle effect */}
              <div className="absolute -top-1 -right-1 size-3">
                <SparklesIcon className="size-3 text-yellow-400 dark:text-yellow-300 animate-pulse" />
              </div>
            </Badge>
          </div>
          
          {/* Time ago with premium styling */}
          {row.original.startedAt && row.original.status !== "upcoming" && (
            <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-muted/50 to-muted/30 dark:from-muted/30 dark:to-muted/20 rounded-full backdrop-blur border border-border/50">
              <Clock3Icon className="size-3 text-muted-foreground" />
              <span className="text-xs font-bold text-muted-foreground tracking-wide">
                {formatRelativeTime(new Date(row.original.startedAt))}
              </span>
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "duration",
    header: () => (
      <div className="flex items-center gap-2 font-bold text-foreground">
        <Clock3Icon className="size-4 text-blue-600 dark:text-blue-400" />
        Duration Power
      </div>
    ),
    cell: ({ row }) => {
      const duration = row.original.duration;
      const engagement = duration ? getEngagementTier(duration) : null;
      
      return (
        <div className="space-y-3">
          {/* Premium Duration Display */}
          <div className="relative group">
            <div className={cn(
              "absolute -inset-1 rounded-2xl blur opacity-25 group-hover:opacity-75 transition-all duration-500",
              engagement ? engagement.glow : "shadow-gray-500/50 dark:shadow-gray-400/60"
            )} />
            
            <Badge
              variant="outline"
              className={cn(
                "relative font-bold px-4 py-2.5 text-sm border-2 transition-all duration-500 group-hover:scale-110",
                duration 
                  ? `bg-gradient-to-br ${engagement?.color} text-white border-white/30 shadow-2xl backdrop-blur-sm`
                  : "bg-gradient-to-br from-muted to-muted-foreground/50 text-muted-foreground border-border shadow-xl"
              )}>
              <Clock3Icon className="size-5 mr-3 drop-shadow-lg" />
              <span className="font-bold tracking-wide">
                {duration ? formatDuration(duration) : "Pending"}
              </span>
              
              {engagement && (
                <div className="absolute -top-1 -right-1 size-4 bg-white/20 rounded-full flex items-center justify-center backdrop-blur">
                  <engagement.icon className="size-2.5 text-white" />
                </div>
              )}
            </Badge>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "engagement",
    header: () => (
      <div className="flex items-center gap-2 font-bold text-foreground">
        <Star className="size-4 text-yellow-600 dark:text-yellow-400" />
        Engagement Level
      </div>
    ),
    cell: ({ row }) => {
      const duration = row.original.duration || 0;
      const engagement = getEngagementTier(duration);
      const EngagementIcon = engagement.icon;
      
      return (
        <div className="space-y-3">
          {/* Revolutionary Engagement Badge */}
          <div className="relative group">
            <div className={cn(
              "absolute -inset-1 rounded-2xl blur opacity-25 group-hover:opacity-75 transition-all duration-500",
              engagement.glow
            )} />
            
            <Badge
              variant="outline"
              className={cn(
                "relative font-bold px-4 py-2.5 text-sm border-2 transition-all duration-500 group-hover:scale-110 group-hover:rotate-1",
                `bg-gradient-to-br ${engagement.color} text-white border-white/30 shadow-2xl backdrop-blur-sm`
              )}>
              <EngagementIcon className="size-5 mr-3 drop-shadow-lg animate-pulse" />
              <span className="font-bold tracking-wide">{engagement.label}</span>
              
              {/* Premium tier indicator */}
              <div className="absolute -top-2 -right-2 flex space-x-0.5">
                {[...Array(engagement.tier === "legendary" ? 5 : engagement.tier === "epic" ? 4 : engagement.tier === "premium" ? 3 : engagement.tier === "quality" ? 2 : 1)].map((_, i) => (
                  <Star key={i} className="size-2 text-yellow-300 fill-current animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            </Badge>
          </div>
          
          {/* Achievement unlock message */}
          {row.original.status === "completed" && duration > 1800 && (
            <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 dark:from-yellow-400/30 dark:to-orange-400/30 rounded-full border border-yellow-400/30 dark:border-yellow-500/30 backdrop-blur">
              <Award className="size-3 text-yellow-600 dark:text-yellow-400" />
              <span className="text-xs font-bold text-yellow-800 dark:text-yellow-200 tracking-wide">
                Achievement Unlocked!
              </span>
            </div>
          )}
        </div>
      );
    },
  },
];

interface PremiumMeetingsTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  onRowClick?: (row: TData) => void;
}

export function PremiumMeetingsTable<TData, TValue>({
  columns,
  data,
  onRowClick,
}: PremiumMeetingsTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-6 p-1">
      {table.getRowModel().rows?.length ? (
        table.getRowModel().rows.map((row) => (
          <div
            onClick={() => onRowClick?.(row.original)}
            key={row.id}
            className="group cursor-pointer bg-card rounded-xl border border-border shadow-sm hover:shadow-lg hover:border-blue-300/50 dark:hover:border-blue-600/50 transition-all duration-300 overflow-hidden"
          >
            {/* Card Header with gradient */}
            <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {row.getVisibleCells().map((cell, index) => (
                  <div key={cell.id} className={`${index === 0 ? 'lg:border-r lg:border-border lg:pr-8' : ''}`}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Card Footer with subtle pattern */}
            <div className="h-2 bg-gradient-to-r from-muted/50 to-blue-50/30 dark:from-muted/30 dark:to-blue-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        ))
      ) : (
        <div className="text-center text-muted-foreground py-12 bg-muted/50 rounded-xl border-2 border-dashed border-border">
          <div className="space-y-2">
            <h3 className="font-medium text-foreground">No meetings found</h3>
            <p className="text-sm">Create your first meeting to get started.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Premium CSS animations and effects
export const premiumTableStyles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-10px) rotate(180deg); }
  }
  
  @keyframes spin-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  
  @keyframes glow-pulse {
    0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.3); }
    50% { box-shadow: 0 0 40px rgba(59, 130, 246, 0.6); }
  }
  
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
  
  .animate-spin-slow {
    animation: spin-slow 10s linear infinite;
  }
  
  .animate-glow {
    animation: glow-pulse 2s ease-in-out infinite;
  }
`;
