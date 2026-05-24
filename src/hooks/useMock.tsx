import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import {
  mockCategories, mockProducts, mockTables, mockOrders, mockProductOptions,
  getProductOptions, generateOrderNumber, getNextOrderId,
  type MockCategory, type MockProduct, type MockProductOption,
  type MockTable, type MockOrder, type MockOrderItem, type MockOrderItemOption,
} from "@/data/mock";

interface CartItem {
  tempId: string;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  options: Array<{ optionName: string; choiceName: string; priceModifier: number }>;
  notes: string;
  image?: string;
}

interface MockContextType {
  // Products
  categories: MockCategory[];
  products: MockProduct[];
  getProduct: (id: number) => MockProduct | undefined;
  getProductWithOptions: (id: number) => { product: MockProduct; options: MockProductOption[] } | null;
  toggleProductActive: (id: number) => void;

  // Tables
  tables: MockTable[];
  addTable: (name: string, area?: string) => void;
  deleteTable: (id: number) => void;

  // Orders
  orders: MockOrder[];
  activeOrders: MockOrder[];
  createOrder: (data: {
    tableId?: number;
    orderType: MockOrder["orderType"];
    customerName?: string;
    notes?: string;
    items: Array<{
      productId: number;
      productName: string;
      unitPrice: string;
      quantity: number;
      subtotal: string;
      notes?: string;
      options?: Array<{ optionName: string; choiceName: string; priceModifier: string }>;
    }>;
  }) => { id: number; orderNumber: string };
  updateOrderStatus: (id: number, status: MockOrder["status"]) => void;
  updateOrderPayment: (id: number, paymentStatus: MockOrder["paymentStatus"], paymentMethod?: MockOrder["paymentMethod"]) => void;

  // Cart
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  addToCart: (product: MockProduct, opts?: CartItem["options"]) => void;
  updateCartQty: (tempId: string, delta: number) => void;
  removeFromCart: (tempId: string) => void;
  clearCart: () => void;

  // Summary
  todaySummary: { totalSales: number; totalOrders: number; pendingOrders: number };
}

const MockContext = createContext<MockContextType | null>(null);

export function MockProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<MockProduct[]>(mockProducts);
  const [tables, setTables] = useState<MockTable[]>(mockTables);
  const [orders, setOrders] = useState<MockOrder[]>(mockOrders);
  const [cart, setCart] = useState<CartItem[]>([]);

  // ─── Products ────────────────────────────────────────────────
  const getProduct = useCallback((id: number) => products.find((p) => p.id === id), [products]);

  const getProductWithOptions = useCallback((id: number) => {
    const product = products.find((p) => p.id === id);
    if (!product) return null;
    return { product, options: getProductOptions(id) };
  }, [products]);

  const toggleProductActive = useCallback((id: number) => {
    setProducts((prev) => prev.map((p) => p.id === id ? { ...p, active: !p.active } : p));
  }, []);

  // ─── Tables ──────────────────────────────────────────────────
  const addTable = useCallback((name: string, area?: string) => {
    const id = tables.length > 0 ? Math.max(...tables.map((t) => t.id)) + 1 : 1;
    setTables((prev) => [...prev, { id, name, area: area || "Main Floor", qrCode: `/menu/${id}`, active: true }]);
  }, [tables]);

  const deleteTable = useCallback((id: number) => {
    setTables((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ─── Orders ──────────────────────────────────────────────────
  const createOrder = useCallback((data: {
    tableId?: number;
    orderType: MockOrder["orderType"];
    customerName?: string;
    notes?: string;
    items: Array<{
      productId: number;
      productName: string;
      unitPrice: string;
      quantity: number;
      subtotal: string;
      notes?: string;
      options?: Array<{ optionName: string; choiceName: string; priceModifier: string }>;
    }>;
  }) => {
    const orderNumber = generateOrderNumber();
    const id = getNextOrderId();
    const subtotal = data.items.reduce((s, i) => s + parseFloat(i.subtotal), 0);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    const now = new Date();
    const orderItems: MockOrderItem[] = data.items.map((item, idx) => ({
      id: Date.now() + idx,
      orderId: id,
      productId: item.productId,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      subtotal: item.subtotal,
      notes: item.notes || null,
      options: (item.options || []).map((o, oidx) => ({
        id: Date.now() + 100 + oidx,
        orderItemId: Date.now() + idx,
        optionName: o.optionName,
        choiceName: o.choiceName,
        priceModifier: o.priceModifier,
      })),
    }));

    const newOrder: MockOrder = {
      id,
      orderNumber,
      tableId: data.tableId ?? null,
      orderType: data.orderType,
      status: "pending",
      paymentStatus: "unpaid",
      paymentMethod: null,
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
      customerName: data.customerName || null,
      notes: data.notes || null,
      createdBy: null,
      createdAt: now,
      updatedAt: now,
      items: orderItems,
    };

    setOrders((prev) => [newOrder, ...prev]);
    return { id, orderNumber };
  }, []);

  const updateOrderStatus = useCallback((id: number, status: MockOrder["status"]) => {
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
  }, []);

  const updateOrderPayment = useCallback((id: number, paymentStatus: MockOrder["paymentStatus"], paymentMethod?: MockOrder["paymentMethod"]) => {
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, paymentStatus, paymentMethod: paymentMethod ?? o.paymentMethod } : o));
  }, []);

  // ─── Cart ────────────────────────────────────────────────────
  const addToCart = useCallback((product: MockProduct, opts?: CartItem["options"]) => {
    const tempId = `${Date.now()}-${Math.random()}`;
    setCart((prev) => [...prev, {
      tempId,
      productId: product.id,
      productName: product.name,
      unitPrice: parseFloat(product.price),
      quantity: 1,
      options: opts || [],
      notes: "",
      image: product.image || undefined,
    }]);
  }, []);

  const updateCartQty = useCallback((tempId: string, delta: number) => {
    setCart((prev) => prev.map((item) => {
      if (item.tempId === tempId) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  }, []);

  const removeFromCart = useCallback((tempId: string) => {
    setCart((prev) => prev.filter((i) => i.tempId !== tempId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  // ─── Summary ─────────────────────────────────────────────────
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter((o) => new Date(o.createdAt) >= today);
  const activeOrders = orders.filter((o) => ["pending", "preparing", "ready"].includes(o.status));

  const todaySummary = {
    totalSales: todayOrders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + parseFloat(o.total), 0),
    totalOrders: todayOrders.length,
    pendingOrders: todayOrders.filter((o) => o.status === "pending").length,
  };

  return (
    <MockContext.Provider value={{
      categories: mockCategories,
      products,
      getProduct,
      getProductWithOptions,
      toggleProductActive,
      tables,
      addTable,
      deleteTable,
      orders,
      activeOrders,
      createOrder,
      updateOrderStatus,
      updateOrderPayment,
      cart,
      setCart,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      todaySummary,
    }}>
      {children}
    </MockContext.Provider>
  );
}

export function useMock() {
  const ctx = useContext(MockContext);
  if (!ctx) throw new Error("useMock must be used within MockProvider");
  return ctx;
}
