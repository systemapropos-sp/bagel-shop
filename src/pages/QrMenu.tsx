import { useState, useMemo } from "react";
import { useParams } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useMock } from "@/hooks/useMock";
import { Coffee, ShoppingCart, Plus, X, Minus, CheckCircle } from "lucide-react";

interface CartItem {
  tempId: string;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

function formatPrice(n: number) {
  return `$${n.toFixed(2)}`;
}

export default function QrMenu() {
  const { tableId } = useParams<{ tableId: string }>();
  const mock = useMock();
  const categories = mock.categories;
  const products = mock.products.filter((p) => p.active);

  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");

  const filteredProducts = useMemo(() => {
    if (!activeCategory) return products;
    return products.filter((p) => p.categoryId === activeCategory);
  }, [products, activeCategory]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }, [cart]);

  const addToCart = (product: { id: number; name: string; price: string; image: string | null }) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) => i.tempId === existing.tempId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        tempId: `${Date.now()}`, productId: product.id, productName: product.name,
        unitPrice: parseFloat(product.price), quantity: 1, image: product.image ?? undefined,
      }];
    });
  };

  const updateQty = (tempId: string, delta: number) => {
    setCart((prev) => prev.map((i) => i.tempId === tempId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
  };

  const removeItem = (tempId: string) => {
    setCart((prev) => prev.filter((i) => i.tempId !== tempId));
  };

  const placeOrder = () => {
    if (cart.length === 0) return;
    const result = mock.createOrder({
      tableId: tableId ? parseInt(tableId) : undefined,
      orderType: "qr",
      customerName: customerName || undefined,
      notes: notes || undefined,
      items: cart.map((item) => ({
        productId: item.productId, productName: item.productName,
        unitPrice: String(item.unitPrice), quantity: item.quantity,
        subtotal: String(item.unitPrice * item.quantity),
      })),
    });
    setOrderNumber(result.orderNumber);
    setCart([]);
    setShowCart(false);
    setShowSuccess(true);
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-dough">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coffee size={24} className="text-coffee" />
            <h1 className="font-poppins font-semibold text-lg text-sesame">BagelBytes</h1>
          </div>
          {tableId && <span className="text-xs text-warm-gray font-inter">Table {tableId}</span>}
          <button onClick={() => setShowCart(true)} className="relative p-2 bg-coffee rounded-full text-white">
            <ShoppingCart size={18} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-bagel-error rounded-full text-white text-xs flex items-center justify-center font-bold">{cart.length}</span>
            )}
          </button>
        </div>
        <div className="max-w-lg mx-auto px-4 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
          <button onClick={() => setActiveCategory(null)}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-inter font-medium transition-colors ${activeCategory === null ? "bg-coffee text-white" : "bg-dough text-sesame"}`}>All</button>
          {categories.map((cat) => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-inter font-medium transition-colors ${activeCategory === cat.id ? "bg-coffee text-white" : "bg-dough text-sesame"}`}>{cat.name}</button>
          ))}
        </div>
      </header>

      {/* Products */}
      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {filteredProducts.map((product, i) => (
          <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl overflow-hidden shadow-card flex">
            <img src={product.image || "/images/bagel-plain.jpg"} alt={product.name} className="w-28 h-28 object-cover shrink-0" loading="lazy" />
            <div className="p-3 flex flex-col justify-between flex-1 min-w-0">
              <div>
                <h3 className="font-poppins font-semibold text-sesame text-sm">{product.name}</h3>
                <p className="text-warm-gray text-xs font-inter mt-0.5 line-clamp-2">{product.description}</p>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="font-inter font-bold text-coffee">{formatPrice(parseFloat(product.price))}</span>
                <button onClick={() => addToCart(product)} className="w-8 h-8 bg-coffee rounded-full flex items-center justify-center text-white hover:bg-[#5A3D2B] transition-colors">
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </main>

      {/* Cart Drawer */}
      <AnimatePresence>
        {showCart && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowCart(false)}>
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()} className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-dough">
                <h2 className="font-poppins font-semibold text-lg text-sesame">Your Order</h2>
                <button onClick={() => setShowCart(false)} className="p-1 text-warm-gray"><X size={22} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {cart.length === 0 ? (
                  <p className="text-warm-gray text-center text-sm font-inter mt-8">Cart is empty</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.tempId} className="bg-cream rounded-xl p-3">
                      <div className="flex items-start justify-between">
                        <h4 className="font-inter font-medium text-sm text-sesame">{item.productName}</h4>
                        <button onClick={() => removeItem(item.tempId)} className="text-warm-gray p-0.5"><X size={14} /></button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQty(item.tempId, -1)} className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm"><Minus size={12} /></button>
                          <span className="font-inter font-semibold text-sm w-4 text-center">{item.quantity}</span>
                          <button onClick={() => updateQty(item.tempId, 1)} className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm"><Plus size={12} /></button>
                        </div>
                        <span className="font-inter font-bold text-sm text-coffee">{formatPrice(item.unitPrice * item.quantity)}</span>
                      </div>
                    </div>
                  ))
                )}
                {cart.length > 0 && (
                  <>
                    <input type="text" placeholder="Your name (optional)" value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-3 bg-cream rounded-xl text-sm font-inter text-sesame placeholder:text-warm-gray focus:outline-none focus:ring-2 focus:ring-coffee/30" />
                    <textarea placeholder="Special requests..." value={notes} onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-3 bg-cream rounded-xl text-sm font-inter text-sesame placeholder:text-warm-gray focus:outline-none focus:ring-2 focus:ring-coffee/30 resize-none h-20" />
                  </>
                )}
              </div>
              {cart.length > 0 && (
                <div className="border-t border-dough p-4 bg-cream/50">
                  <div className="flex justify-between font-bold text-sesame mb-3"><span>Total</span><span>{formatPrice(cartTotal * 1.08)}</span></div>
                  <button onClick={placeOrder} className="w-full h-12 bg-coffee text-white rounded-xl font-inter font-semibold hover:bg-[#5A3D2B] transition-colors">Place Order</button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }} className="bg-white rounded-2xl p-8 text-center max-w-xs mx-4">
              <CheckCircle size={56} className="text-bagel-success mx-auto mb-4" />
              <h2 className="font-poppins font-bold text-xl text-sesame mb-1">Order Placed!</h2>
              <p className="text-warm-gray text-sm font-inter mb-2">Order #{orderNumber}</p>
              <p className="text-warm-gray text-xs font-inter">Your order has been sent to the kitchen.</p>
              <button onClick={() => setShowSuccess(false)} className="mt-4 px-6 py-2 bg-coffee text-white rounded-lg font-inter text-sm">Done</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
