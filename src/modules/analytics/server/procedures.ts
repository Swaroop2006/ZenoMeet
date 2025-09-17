import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { agents, meetings, user } from "@/db/schema";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { TRPCError } from "@trpc/server";

export const analyticsRouter = createTRPCRouter({
  getDashboardData: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.auth.user.id;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get all meetings for the user (no pagination limit for analytics)
    const allMeetings = await db
      .select()
      .from(meetings)
      .where(eq(meetings.userId, userId))
      .orderBy(desc(meetings.createdAt));

    // Get all agents for the user (no pagination limit for analytics)
    const allAgents = await db
      .select()
      .from(agents)
      .where(eq(agents.userId, userId))
      .orderBy(desc(agents.createdAt));

    return {
      meetings: allMeetings,
      agents: allAgents
    };
  }),

  getDashboardAnalytics: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.auth.user.id;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get all meetings for the user
    const allMeetings = await db
      .select()
      .from(meetings)
      .where(eq(meetings.userId, userId))
      .orderBy(desc(meetings.createdAt));

    // Get all agents for the user
    const allAgents = await db
      .select()
      .from(agents)
      .where(eq(agents.userId, userId))
      .orderBy(desc(agents.createdAt));

    // Calculate meeting analytics
    const totalMeetings = allMeetings.length;
    const meetingsThisWeek = allMeetings.filter(m => m.createdAt >= weekAgo).length;
    const meetingsLastWeek = allMeetings.filter(m => {
      const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      return m.createdAt >= twoWeeksAgo && m.createdAt < weekAgo;
    }).length;

    // Calculate agent analytics
    const totalAgents = allAgents.length;
    const agentsThisWeek = allAgents.filter(a => a.createdAt >= weekAgo).length;

    // Calculate weekly trends (last 4 weeks)
    const weeklyTrends = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000);
      const weekEnd = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
      
      const weekMeetings = allMeetings.filter(m => 
        m.createdAt >= weekStart && m.createdAt < weekEnd
      ).length;
      
      const weekAgents = allAgents.filter(a => 
        a.createdAt >= weekStart && a.createdAt < weekEnd
      ).length;

      weeklyTrends.push({
        week: `Week ${4 - i}`,
        meetings: weekMeetings,
        agents: weekAgents,
        date: weekStart.toISOString().split('T')[0]
      });
    }

    // Calculate daily activity for last 30 days
    const dailyActivity = [];
    for (let i = 29; i >= 0; i--) {
      const day = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      
      const dayMeetings = allMeetings.filter(m => 
        m.createdAt >= dayStart && m.createdAt < dayEnd
      ).length;
      
      const dayAgents = allAgents.filter(a => 
        a.createdAt >= dayStart && a.createdAt < dayEnd
      ).length;

      dailyActivity.push({
        date: dayStart.toISOString().split('T')[0],
        meetings: dayMeetings,
        agents: dayAgents,
        dayName: dayStart.toLocaleDateString('en-US', { weekday: 'short' })
      });
    }

    // Calculate meeting duration stats
    const completedMeetings = allMeetings.filter(m => m.status === 'completed' && m.startedAt && m.endedAt);
    const avgDuration = completedMeetings.length > 0 
      ? completedMeetings.reduce((sum, m) => {
          const duration = m.endedAt!.getTime() - m.startedAt!.getTime();
          return sum + duration;
        }, 0) / completedMeetings.length / (1000 * 60) // Convert to minutes
      : 0;

    // Calculate most active days
    const dayActivity = dailyActivity.reduce((acc, day) => {
      acc[day.dayName] = (acc[day.dayName] || 0) + day.meetings + day.agents;
      return acc;
    }, {} as Record<string, number>);

    const mostActiveDay = Object.entries(dayActivity).reduce((max, [day, count]) => 
      count > max.count ? { day, count } : max, 
      { day: 'Mon', count: 0 }
    );

    // Get recent activity (last 10 items)
    const recentMeetings = allMeetings.slice(0, 5).map(m => ({
      id: m.id,
      name: m.name,
      status: m.status,
      createdAt: m.createdAt,
      type: 'meeting' as const
    }));

    const recentAgents = allAgents.slice(0, 5).map(a => ({
      id: a.id,
      name: a.name,
      createdAt: a.createdAt,
      type: 'agent' as const
    }));

    const recentActivity = [...recentMeetings, ...recentAgents]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 10);

    // Calculate growth metrics
    const meetingsGrowth = meetingsLastWeek > 0 
      ? ((meetingsThisWeek - meetingsLastWeek) / meetingsLastWeek) * 100 
      : meetingsThisWeek > 0 ? 100 : 0;

    const agentsGrowth = totalAgents > 0 
      ? ((agentsThisWeek / totalAgents) * 100) 
      : 0;

    return {
      overview: {
        totalMeetings,
        totalAgents,
        meetingsThisWeek,
        meetingsLastWeek,
        meetingsGrowth: Math.round(meetingsGrowth * 100) / 100,
        agentsGrowth: Math.round(agentsGrowth * 100) / 100,
        avgMeetingDuration: Math.round(avgDuration),
        mostActiveDay: mostActiveDay.day
      },
      weeklyTrends,
      dailyActivity,
      recentActivity,
      meetingStats: {
        completed: allMeetings.filter(m => m.status === 'completed').length,
        upcoming: allMeetings.filter(m => m.status === 'upcoming').length,
        cancelled: allMeetings.filter(m => m.status === 'cancelled').length,
        processing: allMeetings.filter(m => m.status === 'processing').length,
        active: allMeetings.filter(m => m.status === 'active').length
      }
    };
  }),

  getMeetingTrends: protectedProcedure
    .input(z.object({
      period: z.enum(['7d', '30d', '90d']).default('30d')
    }))
    .query(async ({ input, ctx }) => {
      const userId = ctx.auth.user.id;
      const now = new Date();
      const days = input.period === '7d' ? 7 : input.period === '30d' ? 30 : 90;
      const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

      const meetings = await db
        .select()
        .from(meetings)
        .where(
          and(
            eq(meetings.userId, userId),
            gte(meetings.createdAt, startDate)
          )
        )
        .orderBy(desc(meetings.createdAt));

      // Group by day
      const dailyData = [];
      for (let i = days - 1; i >= 0; i--) {
        const day = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
        const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
        
        const dayMeetings = meetings.filter(m => 
          m.createdAt >= dayStart && m.createdAt < dayEnd
        );

        dailyData.push({
          date: dayStart.toISOString().split('T')[0],
          meetings: dayMeetings.length,
          completed: dayMeetings.filter(m => m.status === 'completed').length,
          cancelled: dayMeetings.filter(m => m.status === 'cancelled').length
        });
      }

      return dailyData;
    }),

  getAgentActivity: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.auth.user.id;
    const now = new Date();
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const agents = await db
      .select()
      .from(agents)
      .where(eq(agents.userId, userId))
      .orderBy(desc(agents.createdAt));

    // Get meetings for each agent
    const agentActivity = await Promise.all(
      agents.map(async (agent) => {
        const agentMeetings = await db
          .select({ count: count() })
          .from(meetings)
          .where(
            and(
              eq(meetings.userId, userId),
              eq(meetings.agentId, agent.id)
            )
          );

        const recentMeetings = await db
          .select()
          .from(meetings)
          .where(
            and(
              eq(meetings.userId, userId),
              eq(meetings.agentId, agent.id),
              gte(meetings.createdAt, monthAgo)
            )
          )
          .orderBy(desc(meetings.createdAt))
          .limit(5);

        return {
          ...agent,
          totalMeetings: agentMeetings[0]?.count || 0,
          recentMeetings
        };
      })
    );

    return agentActivity;
  })
});
