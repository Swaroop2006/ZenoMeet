'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface DailyActivityHeatmapProps {
  data: Array<{
    date: string
    meetings: number
    agents: number
    dayName: string
  }>
}

export const DailyActivityHeatmap = ({ data }: DailyActivityHeatmapProps) => {
  const getIntensity = (meetings: number, agents: number) => {
    const total = meetings + agents
    if (total === 0) return 'bg-gray-100 dark:bg-gray-800'
    if (total <= 2) return 'bg-green-100 dark:bg-green-900'
    if (total <= 4) return 'bg-yellow-100 dark:bg-yellow-900'
    if (total <= 6) return 'bg-orange-100 dark:bg-orange-900'
    return 'bg-red-100 dark:bg-red-900'
  }

  const getTextColor = (meetings: number, agents: number) => {
    const total = meetings + agents
    if (total === 0) return 'text-gray-400'
    if (total <= 2) return 'text-green-600 dark:text-green-400'
    if (total <= 4) return 'text-yellow-600 dark:text-yellow-400'
    if (total <= 6) return 'text-orange-600 dark:text-orange-400'
    return 'text-red-600 dark:text-red-400'
  }

  // Group data by weeks
  const weeks = []
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Activity Heatmap</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Less</span>
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-gray-100 dark:bg-gray-800 rounded-sm"></div>
              <div className="w-3 h-3 bg-green-100 dark:bg-green-900 rounded-sm"></div>
              <div className="w-3 h-3 bg-yellow-100 dark:bg-yellow-900 rounded-sm"></div>
              <div className="w-3 h-3 bg-orange-100 dark:bg-orange-900 rounded-sm"></div>
              <div className="w-3 h-3 bg-red-100 dark:bg-red-900 rounded-sm"></div>
            </div>
            <span>More</span>
          </div>
          
          <TooltipProvider>
            <div className="space-y-1">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex space-x-1">
                  {week.map((day, dayIndex) => {
                    const total = day.meetings + day.agents
                    return (
                      <Tooltip key={dayIndex}>
                        <TooltipTrigger asChild>
                          <div
                            className={`w-3 h-3 rounded-sm ${getIntensity(day.meetings, day.agents)} ${getTextColor(day.meetings, day.agents)} flex items-center justify-center text-xs font-medium cursor-pointer hover:ring-2 hover:ring-primary/20`}
                          >
                            {total > 0 && total}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-center">
                            <p className="font-medium">{day.dayName}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(day.date).toLocaleDateString()}
                            </p>
                            <p className="text-sm">
                              {day.meetings} meetings, {day.agents} agents
                            </p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )
                  })}
                </div>
              ))}
            </div>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  )
}
