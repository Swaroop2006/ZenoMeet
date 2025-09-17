'use client'

import { useTRPC } from '@/trpc/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, Calendar, Users, Clock, Activity, TrendingUp, TrendingDown } from 'lucide-react'
import { format, subDays, startOfWeek, endOfWeek, startOfDay, endOfDay } from 'date-fns'
import { useSuspenseQuery } from '@tanstack/react-query'

export const SimpleAnalyticsDashboard = () => {
  const trpc = useTRPC()
  
  // Get all analytics data using the dedicated analytics endpoint
  const { data: analyticsData, error } = useSuspenseQuery(
    trpc.analytics.getDashboardData.queryOptions()
  )

  if (error) {
    console.error('Analytics error:', error)
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load analytics data: {error.message}
        </AlertDescription>
      </Alert>
    )
  }

  if (!analyticsData) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No analytics data available.
        </AlertDescription>
      </Alert>
    )
  }

  const meetings = analyticsData.meetings || []
  const agents = analyticsData.agents || []

  console.log('Analytics data:', { meetings: meetings.length, agents: agents.length })
  
  if (meetings.length === 0 && agents.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No data available for analytics. Create some meetings and agents to see insights.
        </AlertDescription>
      </Alert>
    )
  }
  
  // Calculate analytics
  const now = new Date()
  const weekAgo = subDays(now, 7)
  const twoWeeksAgo = subDays(now, 14)
  const monthAgo = subDays(now, 30)
  
  const totalMeetings = meetings.length
  const totalAgents = agents.length
  
  const meetingsThisWeek = meetings.filter(m => 
    new Date(m.createdAt) >= weekAgo
  ).length
  
  const meetingsLastWeek = meetings.filter(m => {
    const createdAt = new Date(m.createdAt)
    return createdAt >= twoWeeksAgo && createdAt < weekAgo
  }).length
  
  const agentsThisWeek = agents.filter(a => 
    new Date(a.createdAt) >= weekAgo
  ).length
  
  const meetingsGrowth = meetingsLastWeek > 0 
    ? ((meetingsThisWeek - meetingsLastWeek) / meetingsLastWeek) * 100 
    : meetingsThisWeek > 0 ? 100 : 0

  // Calculate daily activity for last 30 days
  interface Meeting {
    id: string
    name: string
    status: 'completed' | 'upcoming' | 'cancelled' | 'processing' | 'active'
    createdAt: string
    startedAt?: string
    endedAt?: string
  }

  interface Agent {
    id: string
    name: string
    createdAt: string
  }

  interface DailyActivity {
    date: string
    meetings: number
    agents: number
    dayName: string
  }

  const dailyActivity: DailyActivity[] = []
  for (let i = 29; i >= 0; i--) {
    const day = subDays(now, i)
    const dayStart = startOfDay(day)
    const dayEnd = endOfDay(day)
    
    const dayMeetings = meetings.filter(m => {
      const createdAt = new Date(m.createdAt)
      return createdAt >= dayStart && createdAt < dayEnd
    }).length
    
    const dayAgents = agents.filter(a => {
      const createdAt = new Date(a.createdAt)
      return createdAt >= dayStart && createdAt < dayEnd
    }).length

    dailyActivity.push({
      date: dayStart.toISOString().split('T')[0],
      meetings: dayMeetings,
      agents: dayAgents,
      dayName: dayStart.toLocaleDateString('en-US', { weekday: 'short' })
    })
  }

  // Calculate most active day
  const dayActivity = dailyActivity.reduce((acc, day) => {
    acc[day.dayName] = (acc[day.dayName] || 0) + day.meetings + day.agents
    return acc
  }, {} as Record<string, number>)

  const mostActiveDay = Object.entries(dayActivity).reduce((max, [day, count]) => 
    count > max.count ? { day, count } : max, 
    { day: 'Mon', count: 0 }
  )

  // Calculate average meeting duration for completed meetings
  const completedMeetings = meetings.filter(m => 
    m.status === 'completed' && m.startedAt && m.endedAt
  )
  
  const avgDuration = completedMeetings.length > 0 
    ? completedMeetings.reduce((sum, m) => {
        const duration = new Date(m.endedAt!).getTime() - new Date(m.startedAt!).getTime()
        return sum + duration
      }, 0) / completedMeetings.length / (1000 * 60) // Convert to minutes
    : 0

  // Calculate meeting status breakdown
  const meetingStats = {
    completed: meetings.filter(m => m.status === 'completed').length,
    upcoming: meetings.filter(m => m.status === 'upcoming').length,
    cancelled: meetings.filter(m => m.status === 'cancelled').length,
    processing: meetings.filter(m => m.status === 'processing').length,
    active: meetings.filter(m => m.status === 'active').length
  }

  // Get recent activity
  const recentMeetings = meetings.slice(0, 5).map(m => ({
    id: m.id,
    name: m.name,
    status: m.status,
    createdAt: m.createdAt,
    type: 'meeting' as const
  }))

  const recentAgents = agents.slice(0, 5).map(a => ({
    id: a.id,
    name: a.name,
    createdAt: a.createdAt,
    type: 'agent' as const
  }))

  const recentActivity = [...recentMeetings, ...recentAgents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMeetings}</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              {meetingsGrowth >= 0 ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              )}
              <span className={meetingsGrowth >= 0 ? 'text-green-500' : 'text-red-500'}>
                {Math.abs(meetingsGrowth).toFixed(1)}%
              </span>
              <span>vs last week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Agents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAgents}</div>
            <p className="text-xs text-muted-foreground">
              {agentsThisWeek} created this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{meetingsThisWeek}</div>
            <p className="text-xs text-muted-foreground">
              meetings created
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(avgDuration)}m</div>
            <p className="text-xs text-muted-foreground">
              {completedMeetings.length} completed meetings
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Meeting Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Meeting Status Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {Object.entries(meetingStats).map(([status, count]) => (
              <div key={status} className="text-center">
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-sm text-muted-foreground capitalize">{status}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Activity Insights and Daily Heatmap */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Activity Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Activity Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Most Active Day</span>
                  <span className="text-sm font-bold text-primary">{mostActiveDay.day}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {mostActiveDay.count} total activities
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">This Month</span>
                  <span className="text-sm font-bold text-primary">
                    {dailyActivity.reduce((sum, day) => sum + day.meetings + day.agents, 0)} activities
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {meetingsThisWeek} meetings, {agentsThisWeek} agents this week
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Completion Rate</span>
                  <span className="text-sm font-bold text-primary">
                    {totalMeetings > 0 ? ((meetingStats.completed / totalMeetings) * 100).toFixed(1) : 0}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {meetingStats.completed} of {totalMeetings} meetings completed
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Daily Activity Heatmap */}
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
              
              <div className="space-y-1">
                {Array.from({ length: Math.ceil(dailyActivity.length / 7) }).map((_, weekIndex) => (
                  <div key={weekIndex} className="flex space-x-1">
                    {dailyActivity.slice(weekIndex * 7, (weekIndex + 1) * 7).map((day, dayIndex) => {
                      const total = day.meetings + day.agents
                      const getIntensity = (total: number) => {
                        if (total === 0) return 'bg-gray-100 dark:bg-gray-800'
                        if (total <= 2) return 'bg-green-100 dark:bg-green-900'
                        if (total <= 4) return 'bg-yellow-100 dark:bg-yellow-900'
                        if (total <= 6) return 'bg-orange-100 dark:bg-orange-900'
                        return 'bg-red-100 dark:bg-red-900'
                      }
                      return (
                        <div
                          key={dayIndex}
                          className={`w-3 h-3 rounded-sm ${getIntensity(total)} flex items-center justify-center text-xs font-medium cursor-pointer hover:ring-2 hover:ring-primary/20`}
                          title={`${day.dayName}: ${day.meetings} meetings, ${day.agents} agents`}
                        >
                          {total > 0 && total}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No recent activity
              </div>
            ) : (
              recentActivity.map((item) => (
                <div key={item.id} className="flex items-center space-x-4">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    {item.type === 'meeting' ? (
                      <Calendar className="h-4 w-4 text-primary" />
                    ) : (
                      <Users className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium leading-none">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(item.createdAt), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-muted-foreground">
                        {item.type}
                      </span>
                      {item.type === 'meeting' && item.status && (
                        <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                          {item.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

