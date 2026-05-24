import { relations } from "drizzle-orm";
import {
  categories,
  products,
  productOptions,
  productOptionChoices,
  tables,
  orders,
  orderItems,
  orderItemOptions,
} from "./schema";

export const categoryRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  options: many(productOptions),
}));

export const productOptionRelations = relations(productOptions, ({ one, many }) => ({
  product: one(products, {
    fields: [productOptions.productId],
    references: [products.id],
  }),
  choices: many(productOptionChoices),
}));

export const productOptionChoiceRelations = relations(productOptionChoices, ({ one }) => ({
  option: one(productOptions, {
    fields: [productOptionChoices.optionId],
    references: [productOptions.id],
  }),
}));

export const tableRelations = relations(tables, ({ many }) => ({
  orders: many(orders),
}));

export const orderRelations = relations(orders, ({ one, many }) => ({
  table: one(tables, {
    fields: [orders.tableId],
    references: [tables.id],
  }),
  items: many(orderItems),
}));

export const orderItemRelations = relations(orderItems, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  options: many(orderItemOptions),
}));

export const orderItemOptionRelations = relations(orderItemOptions, ({ one }) => ({
  orderItem: one(orderItems, {
    fields: [orderItemOptions.orderItemId],
    references: [orderItems.id],
  }),
}));
