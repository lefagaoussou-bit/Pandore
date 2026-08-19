import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { createOrder, listOrders, updateOrderStatus } from "./db";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  orders: router({
    create: publicProcedure
      .input(z.object({
        orderNumber: z.string().min(6).max(32),
        customerName: z.string().min(2).max(160),
        customerEmail: z.string().email().optional().or(z.literal("")),
        customerPhone: z.string().min(6).max(40),
        deliveryAddress: z.string().min(3),
        deliverySlot: z.string().min(2).max(80),
        notes: z.string().max(1000).optional(),
        items: z.array(z.object({ id: z.string(), name: z.string(), price: z.number().int().nonnegative(), quantity: z.number().int().positive() })).min(1),
        subtotal: z.number().int().nonnegative(),
        deliveryFee: z.number().int().nonnegative(),
        total: z.number().int().nonnegative(),
      }))
      .mutation(async ({ input }) => {
        await createOrder({
          ...input,
          customerEmail: input.customerEmail || null,
          notes: input.notes || null,
          items: JSON.stringify(input.items),
        });
        return { success: true, orderNumber: input.orderNumber } as const;
      }),
    list: adminProcedure.query(async () => {
      const rows = await listOrders();
      return rows.map(row => ({ ...row, items: JSON.parse(row.items) as Array<{ id: string; name: string; price: number; quantity: number }> }));
    }),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number().int().positive(), status: z.enum(["received", "preparing", "delivered"]) }))
      .mutation(({ input }) => updateOrderStatus(input.id, input.status)),
  }),
});

export type AppRouter = typeof appRouter;
