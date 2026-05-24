import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { tables } from "@db/schema";
import { eq } from "drizzle-orm";

export const tableRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(tables).where(eq(tables.active, true));
  }),

  create: publicQuery
    .input(z.object({
      name: z.string().min(1).max(50),
      area: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(tables).values({
        name: input.name,
        area: input.area || null,
      });
      const id = Number(result[0].insertId);
      // Generate QR code URL
      const qrCode = `/menu/${id}`;
      await db.update(tables).set({ qrCode }).where(eq(tables.id, id));
      return { id, qrCode };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(tables).set({ active: false }).where(eq(tables.id, input.id));
      return { success: true };
    }),
});
