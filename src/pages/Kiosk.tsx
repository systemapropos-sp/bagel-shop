import { useState, useMemo } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useMock } from "@/hooks/useMock";
import { Coffee, Cookie, CircleDot, GlassWater, Plus, Minus, X, CreditCard, Banknote, Smartphone, CheckCircle, ArrowLeft } from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ElementType> = { CircleDot, Cookie, Coffee, GlassWater };

interface CartItem {
  tempId: string;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

function formatPrice(n: number) { return `$${n.toFixed(2)}`; }

export default function Kiosk() {
  const mock = useMock();
  const categories = mock.categories;
  const products = mock.products.filter((p) => p.active);

  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "mobile">("card");
  const [showSuccess, setShowSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const filteredProducts = useMemo(() => {
    if (!activeCategory) return products;
    return products.filter((p) => p.categoryId === activeCategory);
  }, [products, activeCategory]);

  const cartTotal = useMemo(() => {
    const sub = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    return { subtotal: sub, tax: sub * 0.08, total: sub * 1.08 };
  }, [cart]);

  const addToCart = (product: { id: number; name: string; price: string; image: string | null }) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) return prev.map((i) => i.tempId === existing.tempId ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { tempId: `${Date.now()}`, productId: product.id, productName: product.name, unitPrice: parseFloat(product.price), quantity: 1, image: product.image ?? undefined }];
    });
  };

  const updateQty = (tempId: string, delta: number) => {
    setCart((prev) => prev.map((i) => i.tempId === tempId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
  };

  const removeItem = (tempId: string) => setCart((prev) => prev.filter((i) => i.tempId !== tempId));

  const pay = () => {
    const result = mock.createOrder({
      orderType: "kiosk",
      items: cart.map((item) => ({
        productId: item.productId, productName: item.productName,
        unitPrice: String(item.unitPrice), quantity: item.quantity,
        subtotal: String(item.unitPrice * item.quantity),
      })),
    });
    mock.updateOrderPayment(result.id, "paid", paymentMethod);
    setOrderNumber(result.orderNumber);
    setShowPayment(false);
    setShowSuccess(true);
    setTimeout(() => { setShowSuccess(false); setCart([]); setActiveCategory(null); }, 8000);
  };

  if (showSuccess) return (
    <div className="h-screen bg-cream flex flex-col items-center justify-center cursor-pointer" onClick={() => { setShowSuccess(false); setCart([]); setActiveCategory(null); }}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
        <CheckCircle size={80} className="text-bagel-success mx-auto mb-6" />
        <h1 className="font-poppins font-bold text-4xl text-sesame mb-2">Thank You!</h1>
        <p className="text-warm-gray font-inter text-lg mb-4">Your order is being prepared</p>
        <div className="bg-white rounded-2xl p-6 shadow-card inline-block">
          <p className="text-warm-gray text-sm font-inter">Order Number</p>
          <p className="font-poppins font-bold text-3xl text-coffee mt-1">{orderNumber}</p>
        </div>
        <p className="text-warm-gray text-xs font-inter mt-8">Tap anywhere to start a new order</p>
      </motion.div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-cream select-none">
      <header className="h-16 bg-white border-b border-dough flex items-center px-4 gap-3 shrink-0">
        <Link to="/" className="text-coffee mr-3"><ArrowLeft size={24} /></Link>
        <Coffee size={28} className="text-coffee mr-2" />
        <h1 className="font-poppins font-bold text-xl text-sesame">BagelBytes</h1>
        <span className="ml-2 text-warm-gray text-xs font-inter">Self-Order Kiosk</span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar shrink-0">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.icon || ""] || Coffee;
              return (
                <button key={cat.id} onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                  className={`shrink-0 flex items-center gap-2 px-5 py-3 rounded-full font-inter font-semibold text-sm transition-all ${activeCategory === cat.id ? "bg-coffee text-white" : "bg-dough text-sesame"}`}>
                  <Icon size={18} />{cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 gap-4">
              {filteredProducts.map((product) => (
                <motion.button key={product.id} whileTap={{ scale: 0.97 }} onClick={() => addToCart(product)} className="bg-white rounded-2xl overflow-hidden shadow-card text-left">
                  <img src={product.image || "/images/bagel-plain.jpg"} alt={product.name} className="w-full aspect-[4/3] object-cover" loading="lazy" />
                  <div className="p-3">
                    <h3 className="font-poppins font-semibold text-lg text-sesame">{product.name}</h3>
                    <p className="font-inter font-bold text-xl text-coffee mt-1">{formatPrice(parseFloat(product.price))}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <div className="w-80 bg-white border-l border-dough flex flex-col shrink-0">
          <div className="p-4 border-b border-dough"><h2 className="font-poppins font-semibold text-lg text-sesame">Your Order</h2></div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? <div className="text-center text-warm-gray mt-8"><p className="font-inter text-sm">Tap items to add</p></div> :
              cart.map((item) => (
                <div key={item.tempId} className="bg-cream rounded-xl p-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-inter font-medium text-sesame">{item.productName}</h4>
                    <button onClick={() => removeItem(item.tempId)} className="text-warm-gray"><X size={16} /></button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3">
                      <button onClick={() => updateQty(item.tempId, -1)} className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm"><Minus size={16} /></button>
                      <span className="font-inter font-bold text-lg w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateQty(item.tempId, 1)} className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm"><Plus size={16} /></button>
                    </div>
                    <span className="font-inter font-bold text-coffee">{formatPrice(item.unitPrice * item.quantity)}</span>
                  </div>
                </div>
              ))}
          </div>
          <div className="p-4 border-t border-dough bg-cream/50">
            <div className="flex justify-between text-warm-gray text-sm font-inter mb-1"><span>Subtotal</span><span>{formatPrice(cartTotal.subtotal)}</span></div>
            <div className="flex justify-between text-warm-gray text-sm font-inter mb-2"><span>Tax</span><span>{formatPrice(cartTotal.tax)}</span></div>
            <div className="flex justify-between font-poppins font-bold text-2xl text-sesame mb-4"><span>Total</span><span>{formatPrice(cartTotal.total)}</span></div>
            <button onClick={() => setShowPayment(true)} disabled={cart.length === 0}
              className="w-full h-16 bg-coffee text-white rounded-xl font-inter font-bold text-lg hover:bg-[#5A3D2B] disabled:opacity-30 transition-all">Pay Now</button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showPayment && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-3xl p-8 max-w-md w-full mx-4">
              <h2 className="font-poppins font-bold text-2xl text-sesame text-center mb-2">Select Payment</h2>
              <p className="text-center font-poppins font-bold text-3xl text-coffee mb-6">{formatPrice(cartTotal.total)}</p>
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[{ key: "card" as const, icon: CreditCard, label: "Card" }, { key: "cash" as const, icon: Banknote, label: "Cash" }, { key: "mobile" as const, icon: Smartphone, label: "Phone" }].map(({ key, icon: Icon, label }) => (
                  <button key={key} onClick={() => setPaymentMethod(key)} className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all ${paymentMethod === key ? "border-coffee bg-coffee/5" : "border-dough"}`}>
                    <Icon size={28} className={paymentMethod === key ? "text-coffee" : "text-warm-gray"} />
                    <span className="font-inter text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowPayment(false)} className="flex-1 h-14 border-2 border-dough rounded-xl font-inter font-medium">Cancel</button>
                <button onClick={pay} className="flex-1 h-14 bg-coffee text-white rounded-xl font-inter font-bold">Confirm</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
