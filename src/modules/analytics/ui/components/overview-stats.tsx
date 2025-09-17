'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Users, Calendar, Clock, Activity } from 'lucide-react'

interface OverviewStatsProps {
  data: {
    totalMeetings: number
    totalAgents: number
    meetingsThisWeek: number
    meetingsLastWeek: number
    meetingsGrowth: number
    agentsGrowth: number
    avgMeetingDuration: number
    mostActiveDay: string
  }
}

export const OverviewStats = ({ data }: OverviewStatsProps) => {
  const stats = [
    {
      title: 'Total Meetings',
      value: data.totalMeetings,
      icon: Calendar,
      change: data.meetingsGrowth,
      changeLabel: 'vs last week'
    },
    {
      title: 'AI Agents',
      value: data.totalAgents,
      icon: Users,
      change: data.agentsGrowth,
      changeLabel: 'this week'
    },
    {
      title: 'This Week',
      value: data.meetingsThisWeek,
      icon: Activity,
      change: data.meetingsGrowth,
      changeLabel: 'vs last week'
    },
    {
      title: 'Avg Duration',
      value: `${data.avgMeetingDuration}m`,
      icon: Clock,
      change: null,
      changeLabel: null
    }
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            {stat.change !== null && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                {stat.change >= 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span className={stat.change >= 0 ? 'text-green-500' : 'text-red-500'}>
                  {Math.abs(stat.change).toFixed(1)}%
                </span>
                <span>{stat.changeLabel}</span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}