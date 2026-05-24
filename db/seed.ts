import { getDb } from "../api/queries/connection";
import { eq } from "drizzle-orm";
import { categories, products, productOptions, productOptionChoices, tables } from "./schema";

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  // ─── Categories ──────────────────────────────────────────────────
  const catResult = await db.insert(categories).values([
    { name: "Bagels", icon: "CircleDot", color: "#6F4E37", sortOrder: 0 },
    { name: "Muffins", icon: "Cookie", color: "#8B6914", sortOrder: 1 },
    { name: "Coffee", icon: "Coffee", color: "#4A3728", sortOrder: 2 },
    { name: "Donuts", icon: "Donut", color: "#D4A574", sortOrder: 3 },
    { name: "Drinks", icon: "GlassWater", color: "#42A5F5", sortOrder: 4 },
  ]);
  console.log("Categories seeded");

  // ─── Products ────────────────────────────────────────────────────
  const productData = [
    { name: "Plain Bagel", description: "Fresh baked classic bagel, perfectly chewy", price: "3.50", categoryId: 1, image: "/images/bagel-plain.jpg", hasOptions: true },
    { name: "Everything Bagel", description: "Sesame, poppy, onion & garlic topping", price: "4.00", categoryId: 1, image: "/images/bagel-everything.jpg", hasOptions: true },
    { name: "Cinnamon Raisin", description: "Sweet swirls of cinnamon with juicy raisins", price: "4.00", categoryId: 1, image: "/images/bagel-cinnamon.jpg", hasOptions: true },
    { name: "Toasted w/ Cream Cheese", description: "Your choice of bagel toasted with cream cheese spread", price: "5.50", categoryId: 1, image: "/images/bagel-toasted.jpg", hasOptions: true },
    { name: "Blueberry Muffin", description: "Bursting with fresh blueberries", price: "3.75", categoryId: 2, image: "/images/muffin-blueberry.jpg", hasOptions: false },
    { name: "Chocolate Chip Muffin", description: "Loaded with melted chocolate chips", price: "3.75", categoryId: 2, image: "/images/muffin-chocolate.jpg", hasOptions: false },
    { name: "Latte", description: "Espresso with steamed milk and foam art", price: "4.50", categoryId: 3, image: "/images/coffee-latte.jpg", hasOptions: false },
    { name: "Cappuccino", description: "Rich espresso with velvety milk foam", price: "4.25", categoryId: 3, image: "/images/coffee-cappuccino.jpg", hasOptions: false },
    { name: "Americano", description: "Bold espresso diluted with hot water", price: "3.50", categoryId: 3, image: "/images/coffee-americano.jpg", hasOptions: false },
    { name: "Glazed Donut", description: "Classic light & fluffy with sweet glaze", price: "2.50", categoryId: 4, image: "/images/donut-glazed.jpg", hasOptions: false },
    { name: "Chocolate Sprinkle", description: "Chocolate frosted with rainbow sprinkles", price: "3.00", categoryId: 4, image: "/images/donut-chocolate.jpg", hasOptions: false },
    { name: "Orange Juice", description: "Freshly squeezed, 100% natural", price: "4.00", categoryId: 5, image: "/images/drink-juice.jpg", hasOptions: false },
    { name: "Berry Smoothie", description: "Strawberry, blueberry & banana blend", price: "5.50", categoryId: 5, image: "/images/drink-smoothie.jpg", hasOptions: false },
  ];

  await db.insert(products).values(productData);
  console.log("Products seeded");

  // ─── Product Options ────────────────────────────────────────────
  // Cream cheese options for bagels
  const bagelOption = await db.insert(productOptions).values({
    productId: 1, // Plain Bagel
    name: "Cream Cheese",
    required: false,
    maxSelections: 1,
  });
  const opt1Id = Number(bagelOption[0].insertId);

  await db.insert(productOptionChoices).values([
    { optionId: opt1Id, name: "Plain", priceModifier: "1.50" },
    { optionId: opt1Id, name: "Strawberry", priceModifier: "1.75" },
    { optionId: opt1Id, name: "Garlic Herb", priceModifier: "1.75" },
    { optionId: opt1Id, name: "Honey Walnut", priceModifier: "2.00" },
  ]);

  // Add options to other bagels
  for (const pid of [2, 3, 4]) {
    const opt = await db.insert(productOptions).values({
      productId: pid,
      name: "Toasted?",
      required: false,
      maxSelections: 1,
    });
    const oid = Number(opt[0].insertId);
    await db.insert(productOptionChoices).values([
      { optionId: oid, name: "Not Toasted", priceModifier: "0" },
      { optionId: oid, name: "Lightly Toasted", priceModifier: "0" },
      { optionId: oid, name: "Well Toasted", priceModifier: "0" },
    ]);

    const opt2 = await db.insert(productOptions).values({
      productId: pid,
      name: "Spread",
      required: false,
      maxSelections: 1,
    });
    const oid2 = Number(opt2[0].insertId);
    await db.insert(productOptionChoices).values([
      { optionId: oid2, name: "Cream Cheese", priceModifier: "1.50" },
      { optionId: oid2, name: "Butter", priceModifier: "0.75" },
      { optionId: oid2, name: "Peanut Butter", priceModifier: "1.25" },
      { optionId: oid2, name: "No Spread", priceModifier: "0" },
    ]);
  }
  console.log("Product options seeded");

  // ─── Tables ─────────────────────────────────────────────────────
  const tableData = [
    { name: "Table 1", area: "Main Floor" },
    { name: "Table 2", area: "Main Floor" },
    { name: "Table 3", area: "Main Floor" },
    { name: "Table 4", area: "Main Floor" },
    { name: "Table 5", area: "Patio" },
    { name: "Table 6", area: "Patio" },
    { name: "Counter A", area: "Counter" },
    { name: "Counter B", area: "Counter" },
  ];

  for (const t of tableData) {
    const result = await db.insert(tables).values(t);
    const id = Number(result[0].insertId);
    await db.update(tables).set({ qrCode: `/menu/${id}` }).where(eq(tables.id, id));
  }
  console.log("Tables seeded");

  console.log("Seed complete!");
}

seed().catch(console.error);
