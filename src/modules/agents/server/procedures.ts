import { db } from "@/db";
import { agents } from "@/db/schema";
import { createTRPCRouter, baseProcedure, protectedProcedure, premiumProcedure } from "@/trpc/init";
import { TRPCError } from "@trpc/server";
import { agentsInsertSchema, agentsUpdateSchema } from "../schemas";
import { object, z } from "zod";
import { Input } from "@/components/ui/input";
import {and, desc, eq, getTableColumns, ilike, sql} from 'drizzle-orm'
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, MIN_PAGE_SIZE } from "@/constants";
import { count } from "drizzle-orm";
import { generateAgentInstructions } from "@/lib/gemini";


export const agentsRouter = createTRPCRouter({

    update: protectedProcedure.input(agentsUpdateSchema)
    .mutation(async ({input, ctx}) => {
        const [updatedAgent] = await db.update(agents)
        .set(input)
        .where(
            and(
                eq(agents.id, input.id),
                eq(agents.userId, ctx.auth.user.id)
            )
        )
        .returning()

        if(!updatedAgent) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: `Agent with id ${input.id} not found`
            })
        }

        return updatedAgent;
    }),

    remove: protectedProcedure.input(z.object({id:z.string()})).mutation(async ({input, ctx}) => {
        const [removedAgent] = await db
        .delete(agents)
        .where(
            and(
                eq(agents.id, input.id),
                eq(agents.userId, ctx.auth.user.id)
            )
        )
        .returning()

        if(!removedAgent) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: `Agent with id ${input.id} not found`
            })
        }

        await db.delete(agents).where(
            and(
                eq(agents.id, input.id),
                eq(agents.userId, ctx.auth.user.id)
            )
        )

        return removedAgent;
    }),

     getOne: protectedProcedure.input(z.object({id:z.string()})).query(async ({input, ctx}) => {
        const [existingAgent] = await db.select({
            //TODO change to actual count
             meetingCount: sql<number>`5`,
            ...getTableColumns(agents),
           
            
        })
        .from(agents)
        .where(and(
            eq(agents.id, input.id),
            eq(agents.userId, ctx.auth.user.id)
        ))

        if(!existingAgent) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: `Agent with id ${input.id} not found`
            })
        }

        // await new Promise((resolve) => setTimeout(resolve, 5000))

        return existingAgent
    }),

    getMany: protectedProcedure
    .input(z.object({
        page: z.number().default(DEFAULT_PAGE),
        pageSize: z.number()
        .min(MIN_PAGE_SIZE)
        .max(MAX_PAGE_SIZE)
        .default(DEFAULT_PAGE_SIZE),
        search: z.string().nullish()
    })
)
    .query(async ({ctx, input}) => {

        const  {search, page, pageSize} = input
        const data = await db.select({
             meetingCount: sql<number>`1`,
            ...getTableColumns(agents),
        }).from(agents)
        .where(
            and(
                eq(agents.userId, ctx.auth.user.id),
               search? ilike(agents.name,`%${search}%`): undefined,
            )
        )
        .orderBy(desc(agents.createdAt), desc(agents.id))
        .limit(pageSize)
        .offset((page-1)*pageSize)

        const [total] = await db.select({count: count()})
        .from(agents)
        .where(
            and(
                eq(agents.userId, ctx.auth.user.id),
               search? ilike(agents.name,`%${search}%`): undefined,
            )
        )
        const totalPages = Math.ceil(total.count/pageSize)

        return{
            item: data,
            total:total.count,
            totalPages
        }

        // await new Promise((resolve) => setTimeout(resolve, 5000))

        return data
    }),
    create: premiumProcedure("agents")
    .input(agentsInsertSchema)
    .mutation(async ({input, ctx}) => {
        const [createdAgent] = await db.insert(agents)
        .values({
            ...input,
            userId:ctx.auth.user.id,
        }).returning()

        return createdAgent;
    }),

    generateInstructions: protectedProcedure
    .input(z.object({
        agentName: z.string().min(1, "Agent name is required")
    }))
    .mutation(async ({input, ctx}) => {
        try {
            const instructions = await generateAgentInstructions(input.agentName);
            return {
                success: true,
                instructions
            };
        } catch (error: any) {
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: error.message || 'Failed to generate instructions'
            });
        }
    })
})