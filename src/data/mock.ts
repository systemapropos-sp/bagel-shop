// ─── All Mock Data for BagelBytes POS ───────────────────────────

export interface MockCategory {
  id: number;
  name: string;
  icon: string;
  color: string;
  sortOrder: number;
  active: boolean;
}

export interface MockProductOptionChoice {
  id: number;
  name: string;
  priceModifier: string;
}

export interface MockProductOption {
  id: number;
  productId: number;
  name: string;
  required: boolean;
  maxSelections: number;
  choices: MockProductOptionChoice[];
}

export interface MockProduct {
  id: number;
  name: string;
  description: string;
  price: string;
  categoryId: number;
  image: string;
  hasOptions: boolean;
  active: boolean;
}

export interface MockTable {
  id: number;
  name: string;
  area: string;
  qrCode: string;
  active: boolean;
}

export interface MockOrderItemOption {
  id: number;
  orderItemId: number;
  optionName: string;
  choiceName: string;
  priceModifier: string;
}

export interface MockOrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  unitPrice: string;
  quantity: number;
  subtotal: string;
  notes: string | null;
  options: MockOrderItemOption[];
}

export interface MockOrder {
  id: number;
  orderNumber: string;
  tableId: number | null;
  orderType: "dine_in" | "takeout" | "delivery" | "kiosk" | "qr";
  status: "pending" | "preparing" | "ready" | "served" | "cancelled";
  paymentStatus: "unpaid" | "paid" | "refunded";
  paymentMethod: "cash" | "card" | "mobile" | null;
  subtotal: string;
  tax: string;
  total: string;
  customerName: string | null;
  notes: string | null;
  createdBy: number | null;
  createdAt: Date;
  updatedAt: Date;
  items: MockOrderItem[];
}

// ─── CATEGORIES ─────────────────────────────────────────────────
export const mockCategories: MockCategory[] = [
  { id: 1, name: "Bagels", icon: "CircleDot", color: "#6F4E37", sortOrder: 0, active: true },
  { id: 2, name: "Muffins", icon: "Cookie", color: "#8B6914", sortOrder: 1, active: true },
  { id: 3, name: "Coffee", icon: "Coffee", color: "#4A3728", sortOrder: 2, active: true },
  { id: 4, name: "Donuts", icon: "Donut", color: "#D4A574", sortOrder: 3, active: true },
  { id: 5, name: "Drinks", icon: "GlassWater", color: "#42A5F5", sortOrder: 4, active: true },
];

// ─── PRODUCTS ───────────────────────────────────────────────────
export const mockProducts: MockProduct[] = [
  { id: 1, name: "Plain Bagel", description: "Fresh baked classic bagel, perfectly chewy", price: "3.50", categoryId: 1, image: "/images/bagel-plain.jpg", hasOptions: true, active: true },
  { id: 2, name: "Everything Bagel", description: "Sesame, poppy, onion & garlic topping", price: "4.00", categoryId: 1, image: "/images/bagel-everything.jpg", hasOptions: true, active: true },
  { id: 3, name: "Cinnamon Raisin", description: "Sweet swirls of cinnamon with juicy raisins", price: "4.00", categoryId: 1, image: "/images/bagel-cinnamon.jpg", hasOptions: true, active: true },
  { id: 4, name: "Toasted w/ Cream Cheese", description: "Your choice toasted with cream cheese spread", price: "5.50", categoryId: 1, image: "/images/bagel-toasted.jpg", hasOptions: true, active: true },
  { id: 5, name: "Blueberry Muffin", description: "Bursting with fresh blueberries", price: "3.75", categoryId: 2, image: "/images/muffin-blueberry.jpg", hasOptions: false, active: true },
  { id: 6, name: "Chocolate Chip Muffin", description: "Loaded with melted chocolate chips", price: "3.75", categoryId: 2, image: "/images/muffin-chocolate.jpg", hasOptions: false, active: true },
  { id: 7, name: "Latte", description: "Espresso with steamed milk and foam art", price: "4.50", categoryId: 3, image: "/images/coffee-latte.jpg", hasOptions: false, active: true },
  { id: 8, name: "Cappuccino", description: "Rich espresso with velvety milk foam", price: "4.25", categoryId: 3, image: "/images/coffee-cappuccino.jpg", hasOptions: false, active: true },
  { id: 9, name: "Americano", description: "Bold espresso diluted with hot water", price: "3.50", categoryId: 3, image: "/images/coffee-americano.jpg", hasOptions: false, active: true },
  { id: 10, name: "Glazed Donut", description: "Classic light & fluffy with sweet glaze", price: "2.50", categoryId: 4, image: "/images/donut-glazed.jpg", hasOptions: false, active: true },
  { id: 11, name: "Chocolate Sprinkle", description: "Chocolate frosted with rainbow sprinkles", price: "3.00", categoryId: 4, image: "/images/donut-chocolate.jpg", hasOptions: false, active: true },
  { id: 12, name: "Orange Juice", description: "Freshly squeezed, 100% natural", price: "4.00", categoryId: 5, image: "/images/drink-juice.jpg", hasOptions: false, active: true },
  { id: 13, name: "Berry Smoothie", description: "Strawberry, blueberry & banana blend", price: "5.50", categoryId: 5, image: "/images/drink-smoothie.jpg", hasOptions: false, active: true },
];

// ─── PRODUCT OPTIONS ────────────────────────────────────────────
export const mockProductOptions: MockProductOption[] = [
  {
    id: 1, productId: 1, name: "Cream Cheese", required: false, maxSelections: 1,
    choices: [
      { id: 1, name: "Plain", priceModifier: "1.50" },
      { id: 2, name: "Strawberry", priceModifier: "1.75" },
      { id: 3, name: "Garlic Herb", priceModifier: "1.75" },
      { id: 4, name: "Honey Walnut", priceModifier: "2.00" },
    ],
  },
  {
    id: 2, productId: 2, name: "Toasted?", required: false, maxSelections: 1,
    choices: [
      { id: 5, name: "Not Toasted", priceModifier: "0" },
      { id: 6, name: "Lightly Toasted", priceModifier: "0" },
      { id: 7, name: "Well Toasted", priceModifier: "0" },
    ],
  },
  {
    id: 3, productId: 2, name: "Spread", required: false, maxSelections: 1,
    choices: [
      { id: 8, name: "Cream Cheese", priceModifier: "1.50" },
      { id: 9, name: "Butter", priceModifier: "0.75" },
      { id: 10, name: "Peanut Butter", priceModifier: "1.25" },
      { id: 11, name: "No Spread", priceModifier: "0" },
    ],
  },
  {
    id: 4, productId: 3, name: "Toasted?", required: false, maxSelections: 1,
    choices: [
      { id: 12, name: "Not Toasted", priceModifier: "0" },
      { id: 13, name: "Lightly Toasted", priceModifier: "0" },
      { id: 14, name: "Well Toasted", priceModifier: "0" },
    ],
  },
  {
    id: 5, productId: 3, name: "Spread", required: false, maxSelections: 1,
    choices: [
      { id: 15, name: "Cream Cheese", priceModifier: "1.50" },
      { id: 16, name: "Butter", priceModifier: "0.75" },
      { id: 17, name: "Honey", priceModifier: "1.00" },
    ],
  },
  {
    id: 6, productId: 4, name: "Cream Cheese Flavor", required: false, maxSelections: 1,
    choices: [
      { id: 18, name: "Plain", priceModifier: "0" },
      { id: 19, name: "Strawberry", priceModifier: "0.25" },
      { id: 20, name: "Scallion", priceModifier: "0.25" },
    ],
  },
];

// ─── TABLES ─────────────────────────────────────────────────────
export const mockTables: MockTable[] = [
  { id: 1, name: "Table 1", area: "Main Floor", qrCode: "/menu/1", active: true },
  { id: 2, name: "Table 2", area: "Main Floor", qrCode: "/menu/2", active: true },
  { id: 3, name: "Table 3", area: "Main Floor", qrCode: "/menu/3", active: true },
  { id: 4, name: "Table 4", area: "Main Floor", qrCode: "/menu/4", active: true },
  { id: 5, name: "Table 5", area: "Patio", qrCode: "/menu/5", active: true },
  { id: 6, name: "Table 6", area: "Patio", qrCode: "/menu/6", active: true },
  { id: 7, name: "Counter A", area: "Counter", qrCode: "/menu/7", active: true },
  { id: 8, name: "Counter B", area: "Counter", qrCode: "/menu/8", active: true },
];

// ─── DEMO ORDERS ────────────────────────────────────────────────
function minutesAgo(m: number): Date {
  return new Date(Date.now() - m * 60000);
}

export const mockOrders: MockOrder[] = [
  {
    id: 1, orderNumber: "B-001045", tableId: 3, orderType: "dine_in", status: "pending",
    paymentStatus: "unpaid", paymentMethod: null, subtotal: "12.50", tax: "1.00", total: "13.50",
    customerName: null, notes: null, createdBy: null,
    createdAt: minutesAgo(2), updatedAt: minutesAgo(2),
    items: [
      { id: 1, orderId: 1, productId: 1, productName: "Plain Bagel", unitPrice: "3.50", quantity: 2, subtotal: "7.00", notes: null,
        options: [{ id: 1, orderItemId: 1, optionName: "Cream Cheese", choiceName: "Strawberry", priceModifier: "1.75" }] },
      { id: 2, orderId: 1, productId: 7, productName: "Latte", unitPrice: "4.50", quantity: 1, subtotal: "4.50", notes: null, options: [] },
    ],
  },
  {
    id: 2, orderNumber: "B-001046", tableId: 1, orderType: "dine_in", status: "pending",
    paymentStatus: "unpaid", paymentMethod: null, subtotal: "15.75", tax: "1.26", total: "17.01",
    customerName: null, notes: "Extra hot coffee", createdBy: null,
    createdAt: minutesAgo(5), updatedAt: minutesAgo(5),
    items: [
      { id: 3, orderId: 2, productId: 2, productName: "Everything Bagel", unitPrice: "4.00", quantity: 2, subtotal: "8.00", notes: null,
        options: [{ id: 2, orderItemId: 3, optionName: "Spread", choiceName: "Cream Cheese", priceModifier: "1.50" }] },
      { id: 4, orderId: 2, productId: 5, productName: "Blueberry Muffin", unitPrice: "3.75", quantity: 1, subtotal: "3.75", notes: null, options: [] },
      { id: 5, orderId: 2, productId: 8, productName: "Cappuccino", unitPrice: "4.25", quantity: 1, subtotal: "4.25", notes: null, options: [] },
    ],
  },
  {
    id: 3, orderNumber: "B-001047", tableId: null, orderType: "takeout", status: "preparing",
    paymentStatus: "paid", paymentMethod: "card", subtotal: "21.00", tax: "1.68", total: "22.68",
    customerName: "Mike", notes: null, createdBy: null,
    createdAt: minutesAgo(8), updatedAt: minutesAgo(8),
    items: [
      { id: 6, orderId: 3, productId: 3, productName: "Cinnamon Raisin", unitPrice: "4.00", quantity: 3, subtotal: "12.00", notes: null, options: [] },
      { id: 7, orderId: 3, productId: 9, productName: "Americano", unitPrice: "3.50", quantity: 2, subtotal: "7.00", notes: null, options: [] },
      { id: 8, orderId: 3, productId: 10, productName: "Glazed Donut", unitPrice: "2.50", quantity: 2, subtotal: "5.00", notes: null, options: [] },
    ],
  },
  {
    id: 4, orderNumber: "B-001048", tableId: 5, orderType: "dine_in", status: "preparing",
    paymentStatus: "unpaid", paymentMethod: null, subtotal: "9.25", tax: "0.74", total: "9.99",
    customerName: null, notes: null, createdBy: null,
    createdAt: minutesAgo(12), updatedAt: minutesAgo(12),
    items: [
      { id: 9, orderId: 4, productId: 4, productName: "Toasted w/ Cream Cheese", unitPrice: "5.50", quantity: 1, subtotal: "5.50", notes: null, options: [] },
      { id: 10, orderId: 4, productId: 12, productName: "Orange Juice", unitPrice: "4.00", quantity: 1, subtotal: "4.00", notes: null, options: [] },
    ],
  },
  {
    id: 5, orderNumber: "B-001049", tableId: 7, orderType: "dine_in", status: "ready",
    paymentStatus: "paid", paymentMethod: "cash", subtotal: "18.50", tax: "1.48", total: "19.98",
    customerName: null, notes: null, createdBy: null,
    createdAt: minutesAgo(15), updatedAt: minutesAgo(15),
    items: [
      { id: 11, orderId: 5, productId: 6, productName: "Chocolate Chip Muffin", unitPrice: "3.75", quantity: 2, subtotal: "7.50", notes: null, options: [] },
      { id: 12, orderId: 5, productId: 11, productName: "Chocolate Sprinkle", unitPrice: "3.00", quantity: 2, subtotal: "6.00", notes: null, options: [] },
      { id: 13, orderId: 5, productId: 7, productName: "Latte", unitPrice: "4.50", quantity: 1, subtotal: "4.50", notes: null, options: [] },
    ],
  },
  {
    id: 6, orderNumber: "B-001050", tableId: null, orderType: "kiosk", status: "ready",
    paymentStatus: "paid", paymentMethod: "card", subtotal: "11.00", tax: "0.88", total: "11.88",
    customerName: null, notes: null, createdBy: null,
    createdAt: minutesAgo(20), updatedAt: minutesAgo(20),
    items: [
      { id: 14, orderId: 6, productId: 1, productName: "Plain Bagel", unitPrice: "3.50", quantity: 2, subtotal: "7.00", notes: null, options: [] },
      { id: 15, orderId: 6, productId: 13, productName: "Berry Smoothie", unitPrice: "5.50", quantity: 1, subtotal: "5.50", notes: null, options: [] },
    ],
  },
];

// ─── HELPERS ────────────────────────────────────────────────────
export function getProductOptions(productId: number): MockProductOption[] {
  return mockProductOptions.filter((o) => o.productId === productId);
}

let nextOrderId = 7;
let nextOrderNum = 51;
export function generateOrderNumber(): string {
  return `B-0010${nextOrderNum++}`;
}
export function getNextOrderId(): number {
  return nextOrderId++;
}
