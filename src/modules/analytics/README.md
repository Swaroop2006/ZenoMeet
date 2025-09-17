# Analytics Dashboard

A comprehensive analytics dashboard for ZenoMeet that provides insights into user meetings and AI agents activity.

## Features

### Overview Statistics
- **Total Meetings**: Complete count of user's meetings with growth indicators
- **AI Agents**: Number of created AI agents with weekly activity
- **Weekly Activity**: Meetings created this week with comparison to last week
- **Completion Rate**: Percentage of completed meetings

### Meeting Analytics
- **Status Breakdown**: Visual breakdown of meeting statuses (completed, upcoming, cancelled, processing, active)
- **Growth Trends**: Week-over-week comparison with percentage changes
- **Recent Activity**: Latest meetings and agents created with timestamps

### Data Sources
The dashboard uses real data from the database:
- `meetings` table: Meeting records with status, timestamps, and metadata
- `agents` table: AI agent records with creation dates and instructions
- `user` table: User information for authentication and data filtering

## Components

### Core Components
- `SimpleAnalyticsDashboard`: Main dashboard component using existing tRPC routers
- `AnalyticsDashboard`: Advanced dashboard with dedicated analytics procedures
- `OverviewStats`: Key metrics cards with trend indicators
- `MeetingStats`: Meeting status breakdown visualization
- `RecentActivity`: Timeline of recent user activity

### Chart Components
- `MeetingTrendsChart`: Area chart showing meeting trends over time
- `WeeklyTrendsChart`: Bar chart comparing weekly activity
- `DailyActivityHeatmap`: GitHub-style activity heatmap
- `AgentActivity`: Detailed AI agent performance metrics

## Usage

### Basic Implementation
```tsx
import { SimpleAnalyticsDashboard } from '@/modules/analytics/ui/views/simple-analytics-dashboard'

export const HomeView = () => {
  return (
    <div className="container mx-auto p-6">
      <SimpleAnalyticsDashboard />
    </div>
  )
}
```

### Advanced Implementation
```tsx
import { AnalyticsDashboard } from '@/modules/analytics/ui/views/analytics-dashboard'

export const HomeView = () => {
  return (
    <div className="container mx-auto p-6">
      <AnalyticsDashboard />
    </div>
  )
}
```

## API Endpoints

### Analytics Router (`/api/trpc/analytics`)
- `getDashboardAnalytics`: Complete dashboard data with overview stats, trends, and activity
- `getMeetingTrends`: Meeting trends over specified time periods (7d, 30d, 90d)
- `getAgentActivity`: AI agent performance and activity metrics

### Data Structure
```typescript
interface DashboardAnalytics {
  overview: {
    totalMeetings: number
    totalAgents: number
    meetingsThisWeek: number
    meetingsLastWeek: number
    meetingsGrowth: number
    agentsGrowth: number
    avgMeetingDuration: number
    mostActiveDay: string
  }
  weeklyTrends: Array<{
    week: string
    meetings: number
    agents: number
    date: string
  }>
  dailyActivity: Array<{
    date: string
    meetings: number
    agents: number
    dayName: string
  }>
  recentActivity: Array<{
    id: string
    name: string
    type: 'meeting' | 'agent'
    status?: string
    createdAt: Date
  }>
  meetingStats: {
    completed: number
    upcoming: number
    cancelled: number
    processing: number
    active: number
  }
}
```

## Styling

The dashboard uses Tailwind CSS with a custom design system:
- **Color Scheme**: Primary green theme with semantic colors for different states
- **Responsive Design**: Mobile-first approach with responsive grid layouts
- **Dark Mode**: Full dark mode support with CSS custom properties
- **Charts**: Recharts library with custom styling and tooltips

## Performance

- **Data Fetching**: Efficient queries with proper pagination and filtering
- **Caching**: React Query caching for optimal performance
- **Loading States**: Skeleton components for smooth loading experience
- **Error Handling**: Comprehensive error states and fallbacks

## Future Enhancements

- Real-time updates with WebSocket connections
- Export functionality for reports
- Advanced filtering and date range selection
- Custom dashboard widgets
- Email notifications for insights
- Integration with external analytics tools
