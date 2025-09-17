'use client'

import { useTRPC } from "@/trpc/client"
import { useQuery } from "@tanstack/react-query"
import { VideoIcon, BotIcon } from "lucide-react"
import { MAX_FREE_AGENTS, MAX_FREE_MEETINGS } from "@/modules/premium/constants"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export const DashboardProgressDisplay = () => {
  const trpc = useTRPC()
  const { data, isLoading } = useQuery(trpc.premium.getFreeUsage.queryOptions())

  if (isLoading || !data) {
    return (
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-muted animate-pulse rounded-lg" />
          <div className="w-20 h-4 bg-muted animate-pulse rounded" />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-muted animate-pulse rounded-lg" />
          <div className="w-20 h-4 bg-muted animate-pulse rounded" />
        </div>
      </div>
    )
  }

  const agentProgress = (data.agentCount / MAX_FREE_AGENTS) * 100
  const meetingProgress = (data.meetingCount / MAX_FREE_MEETINGS) * 100

  return (
    <div className="flex items-center gap-6">
      {/* Meetings Progress */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
            <VideoIcon className="size-4 text-white" />
          </div>
        </div>
        
        <div className="flex-1 min-w-[100px]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-foreground">Meetings</span>
            <span className="text-xs text-muted-foreground">
              {data.meetingCount}/{MAX_FREE_MEETINGS}
            </span>
          </div>
          
          <div className="relative">
            <Progress 
              value={meetingProgress} 
              className="h-2 bg-muted/50"
            />
            <div 
              className="absolute top-0 left-0 h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000"
              style={{ width: `${meetingProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Agents Progress */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-green-500 rounded-lg flex items-center justify-center">
            <BotIcon className="size-4 text-white" />
          </div>
        </div>
        
        <div className="flex-1 min-w-[100px]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-foreground">Agents</span>
            <span className="text-xs text-muted-foreground">
              {data.agentCount}/{MAX_FREE_AGENTS}
            </span>
          </div>
          
          <div className="relative">
            <Progress 
              value={agentProgress} 
              className="h-2 bg-muted/50"
            />
            <div 
              className="absolute top-0 left-0 h-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 transition-all duration-1000"
              style={{ width: `${agentProgress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
