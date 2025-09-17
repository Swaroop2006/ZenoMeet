'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Users, Clock, ChevronDown, Activity, MoreHorizontal } from 'lucide-react'
import { format } from 'date-fns'
import { useState } from 'react'

interface RecentActivityProps {
  data: Array<{
    id: string
    name: string
    type: 'meeting' | 'agent'
    status?: string
    createdAt: Date
  }>
}

export const RecentActivity = ({ data }: RecentActivityProps) => {
  const [visibleCount, setVisibleCount] = useState(4)
  const itemsPerPage = 4


  const getStatusConfig = (status?: string) => {
    switch (status) {
      case 'completed':
        return {
          badgeColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
          iconColor: 'text-green-600'
        }
      case 'upcoming':
        return {
          badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
          iconColor: 'text-blue-600'
        }
      case 'cancelled':
        return {
          badgeColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
          iconColor: 'text-red-600'
        }
      case 'processing':
        return {
          badgeColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
          iconColor: 'text-yellow-600'
        }
      case 'active':
        return {
          badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
          iconColor: 'text-purple-600'
        }
      default:
        return {
          badgeColor: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
          iconColor: 'text-gray-600'
        }
    }
  }

  const handleShowMore = () => {
    setVisibleCount(prev => Math.min(prev + itemsPerPage, data.length))
  }

  const hasMoreItems = visibleCount < data.length
  const visibleData = data.slice(0, visibleCount)

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          <span>Recent Activity</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No recent activity
            </div>
          ) : (
            <>
              {visibleData.map((item, index) => (
                <div key={item.id} className="group flex items-center space-x-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    item.type === 'meeting' 
                      ? 'bg-blue-100 dark:bg-blue-900' 
                      : 'bg-emerald-100 dark:bg-emerald-900'
                  }`}>
                    {item.type === 'meeting' ? (
                      <Calendar className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Users className="w-5 h-5 text-emerald-600" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium leading-none">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(item.createdAt), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {item.type}
                      </Badge>
                      {item.type === 'meeting' && item.status && (
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getStatusConfig(item.status).badgeColor}`}
                        >
                          {item.status}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
              
              {hasMoreItems && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShowMore}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronDown className="h-4 w-4" />
                    Show More ({data.length - visibleCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}