'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Bot, Calendar, Users } from 'lucide-react'
import { format } from 'date-fns'

interface AgentActivityProps {
  data: Array<{
    id: string
    name: string
    instructions: string
    createdAt: Date
    totalMeetings: number
    recentMeetings: Array<{
      id: string
      name: string
      status: string
      createdAt: Date
    }>
  }>
}

export const AgentActivity = ({ data }: AgentActivityProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      case 'active':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Bot className="h-5 w-5" />
          <span>AI Agent Activity</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No agents created yet
            </div>
          ) : (
            data.map((agent) => (
              <div key={agent.id} className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      <Bot className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium">{agent.name}</h4>
                      <Badge variant="outline" className="text-xs">
                        {agent.totalMeetings} meetings
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {agent.instructions}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Created {format(new Date(agent.createdAt), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
                
                {agent.recentMeetings.length > 0 && (
                  <div className="ml-13 space-y-2">
                    <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>Recent meetings:</span>
                    </div>
                    <div className="space-y-1">
                      {agent.recentMeetings.slice(0, 3).map((meeting) => (
                        <div key={meeting.id} className="flex items-center justify-between text-xs">
                          <span className="truncate">{meeting.name}</span>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getStatusColor(meeting.status)}`}
                          >
                            {meeting.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
