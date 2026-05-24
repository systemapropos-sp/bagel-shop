import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { categories, products, productOptions, productOptionChoices } from "@db/schema";
import { eq, and } from "drizzle-orm";

export const productRouter = createRouter({
  // ── Categories ───────────────────────────────────────────────
  categoryList: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(categories).orderBy(categories.sortOrder);
  }),

  categoryCreate: publicQuery
    .input(z.object({
      name: z.string().min(1).max(100),
      icon: z.string().optional(),
      color: z.string().optional(),
      sortOrder: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(categories).values({
        name: input.name,
        icon: input.icon || "Circle",
        color: input.color || "#6F4E37",
        sortOrder: input.sortOrder ?? 0,
      });
      return { id: Number(result[0].insertId) };
    }),

  // ── Products ──────────────────────────────────────────────────
  productList: publicQuery
    .input(z.object({
      categoryId: z.number().optional(),
      active: z.boolean().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];
      if (input?.categoryId) {
        conditions.push(eq(products.categoryId, input.categoryId));
      }
      if (input?.active !== undefined) {
        conditions.push(eq(products.active, input.active));
      }
      const where = conditions.length > 0 ? and(...conditions) : undefined;
      return db.select().from(products).where(where);
    }),

  productGet: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db.select().from(products).where(eq(products.id, input.id));
      return result[0] ?? null;
    }),

  productWithOptions: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const product = await db.select().from(products).where(eq(products.id, input.id));
      if (!product[0]) return null;

      const options = await db.select().from(productOptions).where(eq(productOptions.productId, input.id));
      const optionsWithChoices = await Promise.all(
        options.map(async (opt) => {
          const choices = await db.select().from(productOptionChoices).where(eq(productOptionChoices.optionId, opt.id));
          return { ...opt, choices };
        })
      );

      return { ...product[0], options: optionsWithChoices };
    }),

  productCreate: publicQuery
    .input(z.object({
      name: z.string().min(1).max(200),
      description: z.string().optional(),
      price: z.string().or(z.number()),
      categoryId: z.number(),
      image: z.string().optional(),
      hasOptions: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const price = typeof input.price === "string" ? input.price : String(input.price);
      const result = await db.insert(products).values({
        name: input.name,
        description: input.description || null,
        price,
        categoryId: input.categoryId,
        image: input.image || null,
        hasOptions: input.hasOptions ?? false,
      });
      return { id: Number(result[0].insertId) };
    }),

  productToggleActive: publicQuery
    .input(z.object({ id: z.number(), active: z.boolean() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(products).set({ active: input.active }).where(eq(products.id, input.id));
      return { success: true };
    }),

  // ── Options ───────────────────────────────────────────────────
  optionCreate: publicQuery
    .input(z.object({
      productId: z.number(),
      name: z.string().min(1),
      required: z.boolean().optional(),
      maxSelections: z.number().optional(),
      choices: z.array(z.object({
        name: z.string(),
        priceModifier: z.string().or(z.number()).optional(),
      })).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const optResult = await db.insert(productOptions).values({
        productId: input.productId,
        name: input.name,
        required: input.required ?? false,
        maxSelections: input.maxSelections ?? 1,
      });
      const optionId = Number(optResult[0].insertId);

      if (input.choices?.length) {
        await db.insert(productOptionChoices).values(
          input.choices.map((c) => ({
            optionId,
            name: c.name,
            priceModifier: String(c.priceModifier ?? 0),
          }))
        );
      }

      return { id: optionId };
    }),
});
