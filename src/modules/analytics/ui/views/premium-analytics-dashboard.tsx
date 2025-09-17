'use client'

import { useTRPC } from '@/trpc/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  AlertCircle, 
  Calendar, 
  Users, 
  Clock, 
  Activity, 
  TrendingUp, 
  TrendingDown,
  BarChart3,
  PieChart,
  Target,
  Zap,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal
} from 'lucide-react'
import { format, subDays, startOfDay, endOfDay } from 'date-fns'
import { useSuspenseQuery } from '@tanstack/react-query'
import { RecentActivity } from '../components/recent-activity'

export const PremiumAnalyticsDashboard = () => {
  const trpc = useTRPC()
  
  // Get all analytics data using the dedicated analytics endpoint
  const { data: analyticsData, error } = useSuspenseQuery(
    trpc.analytics.getDashboardData.queryOptions()
  )

  if (error) {
    console.error('Analytics error:', error)
    return (
      <Alert variant="destructive" className="border-red-200 bg-red-50 dark:bg-red-950">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load analytics data: {error.message}
        </AlertDescription>
      </Alert>
    )
  }

  if (!analyticsData) {
    return (
      <Alert variant="destructive" className="border-red-200 bg-red-50 dark:bg-red-950">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No analytics data available.
        </AlertDescription>
      </Alert>
    )
  }

  const meetings = analyticsData.meetings || []
  const agents = analyticsData.agents || []

  if (meetings.length === 0 && agents.length === 0) {
    return (
      <div className="min-h-[600px] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950/50 dark:to-indigo-900/50 rounded-full flex items-center justify-center">
            <BarChart3 className="w-12 h-12 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-foreground">No Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              Create some meetings and AI agents to see comprehensive analytics and insights.
            </p>
          </div>
        </div>
      </div>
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
  const dailyActivity: { 
    date: string; 
    meetings: number; 
    agents: number; 
    dayName: string; 
    fullDate: Date;
    meetingObjects: any[];
    agentObjects: any[];
  }[] = []
  for (let i = 29; i >= 0; i--) {
    const day = subDays(now, i)
    const dayStart = startOfDay(day)
    const dayEnd = endOfDay(day)
    
    const dayMeetings = meetings.filter(m => {
      const createdAt = new Date(m.createdAt)
      return createdAt >= dayStart && createdAt < dayEnd
    })
    
    const dayAgents = agents.filter(a => {
      const createdAt = new Date(a.createdAt)
      return createdAt >= dayStart && createdAt < dayEnd
    })

    dailyActivity.push({
      date: dayStart.toISOString().split('T')[0],
      meetings: dayMeetings.length,
      agents: dayAgents.length,
      dayName: dayStart.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: dayStart,
      meetingObjects: dayMeetings,
      agentObjects: dayAgents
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
    createdAt: new Date(m.createdAt),
    type: 'meeting' as const
  }))

  const recentAgents = agents.slice(0, 5).map(a => ({
    id: a.id,
    name: a.name,
    createdAt: new Date(a.createdAt),
    type: 'agent' as const
  }))

  const recentActivity = [...recentMeetings, ...recentAgents]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 8)

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Analytics Performance Hub
          </h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive insights into your meetings and AI agents performance
          </p>
        </div>
        <div className="flex items-center space-x-2">
          
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Meetings"
          value={totalMeetings}
          icon={Calendar}
          trend={meetingsGrowth}
          trendLabel="vs last week"
          color="blue"
          gradient="from-blue-500 to-blue-600"
        />
        
        <MetricCard
          title="AI Agents"
          value={totalAgents}
          icon={Users}
          trend={agentsThisWeek}
          trendLabel="this week"
          color="emerald"
          gradient="from-emerald-500 to-emerald-600"
        />
        
        <MetricCard
          title="This Week"
          value={meetingsThisWeek}
          icon={Activity}
          trend={meetingsGrowth}
          trendLabel="vs last week"
          color="purple"
          gradient="from-purple-500 to-purple-600"
        />
        
        <MetricCard
          title="Avg Duration"
          value={`${Math.round(avgDuration)}m`}
          icon={Clock}
          trend={completedMeetings.length}
          trendLabel="completed"
          color="amber"
          gradient="from-amber-500 to-amber-600"
        />
      </div>

      {/* Charts and Insights Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Meeting Status Breakdown */}
        <Card className="lg:col-span-1 border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="w-5 h-5 text-blue-600" />
              <span>Meeting Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(meetingStats).map(([status, count]) => {
                const percentage = totalMeetings > 0 ? (count / totalMeetings) * 100 : 0
                const statusConfig = getStatusConfig(status)
                return (
                  <div key={status} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${statusConfig.bgColor}`} />
                        <span className="text-sm font-medium capitalize">{status}</span>
                      </div>
                      <span className="text-sm font-bold">{count}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${statusConfig.bgColor}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground">{percentage.toFixed(1)}%</div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Activity Insights */}
        <Card className="lg:col-span-2 border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-emerald-600" />
              <span>Activity Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Most Active Day</p>
                      <p className="text-2xl font-bold text-blue-600">{mostActiveDay.day}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                      <Zap className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{mostActiveDay.count} total activities</p>
                </div>

                <div className="p-4 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950 dark:to-green-950 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                      <p className="text-2xl font-bold text-emerald-600">
                        {totalMeetings > 0 ? ((meetingStats.completed / totalMeetings) * 100).toFixed(1) : 0}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center">
                      <Target className="w-6 h-6 text-emerald-600" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{meetingStats.completed} of {totalMeetings} meetings</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-950 dark:to-violet-950 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">This Month</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {dailyActivity.reduce((sum, day) => sum + day.meetings + day.agents, 0)}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">total activities</p>
                </div>

                <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">This Week</p>
                      <p className="text-2xl font-bold text-amber-600">
                        {meetingsThisWeek + agentsThisWeek}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900 rounded-full flex items-center justify-center">
                      <Activity className="w-6 h-6 text-amber-600" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{meetingsThisWeek} meetings, {agentsThisWeek} agents</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Activity Heatmap */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            <span>Daily Activity Heatmap</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Less</span>
              <div className="flex space-x-1">
                {['#e5e7eb', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb'].map((color, i) => (
                  <div key={i} className="w-3 h-3 rounded-sm border border-gray-300 dark:border-gray-600" style={{ backgroundColor: color }} />
                ))}
              </div>
              <span>More</span>
            </div>
            
            {/* Color Legend */}
            <div className="flex items-center justify-center space-x-4 text-xs text-muted-foreground mt-2">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-blue-400 border border-blue-500"></div>
                <span>Meetings</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-emerald-400 border border-emerald-500"></div>
                <span>Agents</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-purple-400 border border-purple-500"></div>
                <span>Both</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-muted border border-gray-300 dark:border-gray-600"></div>
                <span>Empty</span>
              </div>
            </div>
            
            <div className="space-y-1">
              {Array.from({ length: Math.ceil(dailyActivity.length / 7) }).map((_, weekIndex) => (
                <div key={weekIndex} className="flex space-x-1">
                  {dailyActivity.slice(weekIndex * 7, (weekIndex + 1) * 7).map((day, dayIndex) => {
                    const total = day.meetings + day.agents
                    const hasMeetings = day.meetings > 0
                    const hasAgents = day.agents > 0
                    const intensity = getActivityIntensity(total, hasMeetings, hasAgents)
                    return (
                      <div
                        key={dayIndex}
                        className={`w-4 h-4 rounded-sm border ${intensity.borderColor} flex items-center justify-center text-xs font-medium cursor-pointer hover:ring-2 hover:ring-blue-200 dark:hover:ring-blue-800 transition-all duration-200 hover:scale-110`}
                        title={generateTooltipContent(day)}
                        style={{ backgroundColor: intensity.color }}
                      >
                        {total > 0 && (
                          <span className="text-white dark:text-white font-bold text-[10px]">
                            {total}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <RecentActivity data={recentActivity} />
    </div>
  )
}

// Metric Card Component
const MetricCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendLabel, 
  color, 
  gradient 
}: {
  title: string
  value: string | number
  icon: any
  trend: number
  trendLabel: string
  color: string
  gradient: string
}) => {
  const isPositive = trend >= 0
  const TrendIcon = isPositive ? ArrowUpRight : ArrowDownRight
  
  return (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-muted/20 group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg bg-gradient-to-r ${gradient} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-foreground mb-2">
          {value}
        </div>
        <div className="flex items-center space-x-1 text-sm">
          <TrendIcon className={`h-4 w-4 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`} />
          <span className={`font-medium ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
            {Math.abs(trend).toFixed(1)}%
          </span>
          <span className="text-muted-foreground">{trendLabel}</span>
        </div>
      </CardContent>
    </Card>
  )
}

// Helper functions
const getStatusConfig = (status: string) => {
  const configs = {
    completed: {
      bgColor: 'bg-emerald-500',
      badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300'
    },
    upcoming: {
      bgColor: 'bg-blue-500',
      badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
    },
    cancelled: {
      bgColor: 'bg-red-500',
      badgeColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    },
    processing: {
      bgColor: 'bg-amber-500',
      badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
    },
    active: {
      bgColor: 'bg-purple-500',
      badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
    }
  }
  return configs[status as keyof typeof configs] || configs.completed
}

// Function to generate detailed tooltip content
const generateTooltipContent = (day: {
  dayName: string;
  fullDate: Date;
  meetingObjects: any[];
  agentObjects: any[];
}) => {
  const { dayName, fullDate, meetingObjects, agentObjects } = day
  const formattedDate = fullDate.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })
  
  let content = `${dayName}, ${formattedDate}\n\n`
  
  if (meetingObjects.length > 0) {
    content += `📅 Meetings (${meetingObjects.length}):\n`
    for (let i = 0; i < meetingObjects.length; i++) {
      const meeting = meetingObjects[i]
      const time = new Date(meeting.createdAt).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
      const title = meeting.title || `Meeting ${i + 1}`
      content += `  • ${time} - ${title}\n`
    }
    content += '\n'
  }
  
  if (agentObjects.length > 0) {
    content += `🤖 AI Agents (${agentObjects.length}):\n`
    for (let i = 0; i < agentObjects.length; i++) {
      const agent = agentObjects[i]
      const time = new Date(agent.createdAt).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
      const name = agent.name || `Agent ${i + 1}`
      content += `  • ${time} - ${name}\n`
    }
  }
  
  if (meetingObjects.length === 0 && agentObjects.length === 0) {
    content += 'No activity on this day'
  }
  
  return content
}

const getActivityIntensity = (total: number, hasMeetings: boolean, hasAgents: boolean) => {
  if (total === 0) return { 
    bgColor: 'bg-muted', 
    color: 'hsl(var(--muted))',
    borderColor: 'border-gray-300 dark:border-gray-600'
  }
  
  // Different colors based on activity type
  if (hasMeetings && hasAgents) {
    // Both meetings and agents - purple gradient
    if (total <= 2) return { bgColor: 'bg-purple-200 dark:bg-purple-800/40', color: '#c4b5fd', borderColor: 'border-purple-300 dark:border-purple-700' }
    if (total <= 4) return { bgColor: 'bg-purple-300 dark:bg-purple-700/60', color: '#a78bfa', borderColor: 'border-purple-400 dark:border-purple-600' }
    if (total <= 6) return { bgColor: 'bg-purple-400 dark:bg-purple-600/80', color: '#8b5cf6', borderColor: 'border-purple-500 dark:border-purple-500' }
    return { bgColor: 'bg-purple-500 dark:bg-purple-500/90', color: '#7c3aed', borderColor: 'border-purple-600 dark:border-purple-400' }
  } else if (hasMeetings) {
    // Only meetings - blue gradient
    if (total <= 2) return { bgColor: 'bg-blue-200 dark:bg-blue-800/40', color: '#93c5fd', borderColor: 'border-blue-300 dark:border-blue-700' }
    if (total <= 4) return { bgColor: 'bg-blue-300 dark:bg-blue-700/60', color: '#60a5fa', borderColor: 'border-blue-400 dark:border-blue-600' }
    if (total <= 6) return { bgColor: 'bg-blue-400 dark:bg-blue-600/80', color: '#3b82f6', borderColor: 'border-blue-500 dark:border-blue-500' }
    return { bgColor: 'bg-blue-500 dark:bg-blue-500/90', color: '#2563eb', borderColor: 'border-blue-600 dark:border-blue-400' }
  } else if (hasAgents) {
    // Only agents - emerald gradient
    if (total <= 2) return { bgColor: 'bg-emerald-200 dark:bg-emerald-800/40', color: '#6ee7b7', borderColor: 'border-emerald-300 dark:border-emerald-700' }
    if (total <= 4) return { bgColor: 'bg-emerald-300 dark:bg-emerald-700/60', color: '#34d399', borderColor: 'border-emerald-400 dark:border-emerald-600' }
    if (total <= 6) return { bgColor: 'bg-emerald-400 dark:bg-emerald-600/80', color: '#10b981', borderColor: 'border-emerald-500 dark:border-emerald-500' }
    return { bgColor: 'bg-emerald-500 dark:bg-emerald-500/90', color: '#059669', borderColor: 'border-emerald-600 dark:border-emerald-400' }
  }
  
  // Fallback
  return { bgColor: 'bg-gray-200 dark:bg-gray-700/50', color: '#9ca3af', borderColor: 'border-gray-300 dark:border-gray-600' }
}
