'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Clock, XCircle, Loader, Play } from 'lucide-react'

interface MeetingStatsProps {
  data: {
    completed: number
    upcoming: number
    cancelled: number
    processing: number
    active: number
  }
}

export const MeetingStats = ({ data }: MeetingStatsProps) => {
  const stats = [
    {
      label: 'Completed',
      value: data.completed,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900'
    },
    {
      label: 'Upcoming',
      value: data.upcoming,
      icon: Clock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900'
    },
    {
      label: 'Active',
      value: data.active,
      icon: Play,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900'
    },
    {
      label: 'Processing',
      value: data.processing,
      icon: Loader,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900'
    },
    {
      label: 'Cancelled',
      value: data.cancelled,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100 dark:bg-red-900'
    }
  ]

  const total = Object.values(data).reduce((sum, value) => sum + value, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Meeting Status Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {stats.map((stat) => {
            const percentage = total > 0 ? (stat.value / total) * 100 : 0
            return (
              <div key={stat.label} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${stat.bgColor}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{stat.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {percentage.toFixed(1)}% of total
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{stat.value}</p>
                </div>
              </div>
            )
          })}
        </div>
        <div className="mt-4 pt-4 border-t">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Total Meetings</span>
            <span className="text-lg font-bold">{total}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
