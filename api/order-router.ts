import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { orders, orderItems, orderItemOptions } from "@db/schema";
import { eq, desc, and, gte } from "drizzle-orm";

function generateOrderNumber(): string {
  const prefix = "B";
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

export const orderRouter = createRouter({
  // ── List Orders ──────────────────────────────────────────────
  list: publicQuery
    .input(z.object({
      status: z.string().optional(),
      dateFrom: z.string().optional(),
      limit: z.number().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];
      if (input?.status) {
        conditions.push(eq(orders.status, input.status as "pending" | "preparing" | "ready" | "served" | "cancelled"));
      }
      if (input?.dateFrom) {
        conditions.push(gte(orders.createdAt, new Date(input.dateFrom)));
      }
      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return db.select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(input?.limit ?? 100);
    }),

  // ── Get Order with Items ─────────────────────────────────────
  get: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const order = await db.select().from(orders).where(eq(orders.id, input.id));
      if (!order[0]) return null;

      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, input.id));
      const itemsWithOptions = await Promise.all(
        items.map(async (item) => {
          const opts = await db.select().from(orderItemOptions).where(eq(orderItemOptions.orderItemId, item.id));
          return { ...item, options: opts };
        })
      );

      return { ...order[0], items: itemsWithOptions };
    }),

  // ── Create Order ─────────────────────────────────────────────
  create: publicQuery
    .input(z.object({
      tableId: z.number().nullable().optional(),
      orderType: z.enum(["dine_in", "takeout", "delivery", "kiosk", "qr"]).default("dine_in"),
      customerName: z.string().optional(),
      notes: z.string().optional(),
      items: z.array(z.object({
        productId: z.number(),
        productName: z.string(),
        unitPrice: z.string().or(z.number()),
        quantity: z.number().min(1),
        subtotal: z.string().or(z.number()),
        notes: z.string().optional(),
        options: z.array(z.object({
          optionName: z.string(),
          choiceName: z.string(),
          priceModifier: z.string().or(z.number()),
        })).optional(),
      })),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const orderNumber = generateOrderNumber();

      const subtotal = input.items.reduce((sum, item) => {
        const itemSub = typeof item.subtotal === "string" ? parseFloat(item.subtotal) : item.subtotal;
        return sum + itemSub;
      }, 0);
      const tax = subtotal * 0.08;
      const total = subtotal + tax;

      const orderResult = await db.insert(orders).values({
        orderNumber,
        tableId: input.tableId ?? null,
        orderType: input.orderType,
        customerName: input.customerName || null,
        notes: input.notes || null,
        subtotal: String(subtotal.toFixed(2)),
        tax: String(tax.toFixed(2)),
        total: String(total.toFixed(2)),
      });
      const orderId = Number(orderResult[0].insertId);

      for (const item of input.items) {
        const itemResult = await db.insert(orderItems).values({
          orderId,
          productId: item.productId,
          productName: item.productName,
          unitPrice: String(item.unitPrice),
          quantity: item.quantity,
          subtotal: String(item.subtotal),
          notes: item.notes || null,
        });
        const orderItemId = Number(itemResult[0].insertId);

        if (item.options?.length) {
          await db.insert(orderItemOptions).values(
            item.options.map((opt) => ({
              orderItemId,
              optionName: opt.optionName,
              choiceName: opt.choiceName,
              priceModifier: String(opt.priceModifier),
            }))
          );
        }
      }

      return { id: orderId, orderNumber };
    }),

  // ── Update Status ────────────────────────────────────────────
  updateStatus: publicQuery
    .input(z.object({
      id: z.number(),
      status: z.enum(["pending", "preparing", "ready", "served", "cancelled"]),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(orders).set({ status: input.status }).where(eq(orders.id, input.id));
      return { success: true };
    }),

  // ── Update Payment ───────────────────────────────────────────
  updatePayment: publicQuery
    .input(z.object({
      id: z.number(),
      paymentStatus: z.enum(["unpaid", "paid", "refunded"]),
      paymentMethod: z.enum(["cash", "card", "mobile"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(orders).set({
        paymentStatus: input.paymentStatus,
        paymentMethod: input.paymentMethod ?? null,
      }).where(eq(orders.id, input.id));
      return { success: true };
    }),

  // ── Active Orders (for kitchen) ──────────────────────────────
  active: publicQuery.query(async () => {
    const db = getDb();
    const activeStatuses = ["pending", "preparing", "ready"] as const;
    const results = await Promise.all(
      activeStatuses.map(async (status) => {
        const items = await db.select().from(orders)
          .where(eq(orders.status, status))
          .orderBy(orders.createdAt);
        return { status, items };
      })
    );
    return results;
  }),

  // ── Today Summary ────────────────────────────────────────────
  todaySummary: publicQuery.query(async () => {
    const db = getDb();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = await db.select().from(orders)
      .where(gte(orders.createdAt, today));

    const totalSales = todayOrders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((sum, o) => sum + parseFloat(String(o.total)), 0);

    const totalOrders = todayOrders.length;
    const pendingOrders = todayOrders.filter((o) => o.status === "pending").length;

    return { totalSales, totalOrders, pendingOrders };
  }),
});
