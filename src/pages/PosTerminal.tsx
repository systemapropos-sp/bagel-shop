import { useState, useMemo } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useMock } from "@/hooks/useMock";
import {
  Search, Minus, Plus, Trash2, ShoppingBag, Coffee,
  Cookie, CircleDot, GlassWater, CreditCard, Banknote, Smartphone,
  ArrowLeft, Receipt, Clock
} from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  CircleDot, Cookie, Coffee, GlassWater,
};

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

function formatPrice(n: number) {
  return `$${n.toFixed(2)}`;
}

export default function PosTerminal() {
  const mock = useMock();
  const categories = mock.categories;
  const products = mock.products;

  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>(mock.cart);
  const [orderType, setOrderType] = useState<"dine_in" | "takeout">("dine_in");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "mobile">("cash");
  const [orderComplete, setOrderComplete] = useState(false);
  const [lastOrderNumber, setLastOrderNumber] = useState("");
  const [optionsProductId, setOptionsProductId] = useState<number | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number[]>>({});

  const productWithOptions = optionsProductId ? mock.getProductWithOptions(optionsProductId) : null;

  // Filter products
  const filteredProducts = useMemo(() => {
    let filtered = products;
    if (activeCategory) filtered = filtered.filter((p) => p.categoryId === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q));
    }
    return filtered.filter((p) => p.active);
  }, [products, activeCategory, searchQuery]);

  // Cart totals
  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const optsTotal = item.options.reduce((o, opt) => o + opt.priceModifier, 0);
      return sum + (item.unitPrice + optsTotal) * item.quantity;
    }, 0);
    const tax = subtotal * 0.08;
    return { subtotal, tax, total: subtotal + tax };
  }, [cart]);

  // ─── Cart Actions ────────────────────────────────────────────
  const addToCart = (product: { id: number; name: string; price: string; image: string | null }) => {
    const price = parseFloat(product.price);
    const tempId = `${Date.now()}-${Math.random()}`;
    const newItem: CartItem = {
      tempId, productId: product.id, productName: product.name,
      unitPrice: price, quantity: 1, options: [], notes: "",
      image: product.image ?? undefined,
    };
    const newCart = [...cart, newItem];
    setCart(newCart);
    mock.setCart(newCart);
  };

  const updateQuantity = (tempId: string, delta: number) => {
    setCart((prev) => {
      const updated = prev.map((item) => item.tempId === tempId
        ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item);
      mock.setCart(updated);
      return updated;
    });
  };

  const removeItem = (tempId: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.tempId !== tempId);
      mock.setCart(updated);
      return updated;
    });
  };

  // ─── Options Modal ───────────────────────────────────────────
  const addWithOptions = () => {
    if (!productWithOptions) return;
    const { product } = productWithOptions;
    const price = parseFloat(product.price);
    const options: CartItem["options"] = [];

    Object.entries(selectedOptions).forEach(([optId, choiceIds]) => {
      const opt = productWithOptions.options.find((o) => o.id === Number(optId));
      choiceIds.forEach((cid) => {
        const choice = opt?.choices.find((c) => c.id === cid);
        if (choice) {
          options.push({
            optionName: opt!.name,
            choiceName: choice.name,
            priceModifier: parseFloat(String(choice.priceModifier)),
          });
        }
      });
    });

    const tempId = `${Date.now()}-${Math.random()}`;
    const newItem: CartItem = {
      tempId, productId: product.id, productName: product.name,
      unitPrice: price, quantity: 1, options, notes: "",
      image: product.image ?? undefined,
    };
    const newCart = [...cart, newItem];
    setCart(newCart);
    mock.setCart(newCart);
    setOptionsProductId(null);
  };

  // ─── Payment ─────────────────────────────────────────────────
  const processPayment = () => {
    if (cart.length === 0) return;

    const result = mock.createOrder({
      orderType,
      items: cart.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        unitPrice: String(item.unitPrice),
        quantity: item.quantity,
        subtotal: String((item.unitPrice + item.options.reduce((s, o) => s + o.priceModifier, 0)) * item.quantity),
        notes: item.notes || undefined,
        options: item.options.map((o) => ({
          optionName: o.optionName,
          choiceName: o.choiceName,
          priceModifier: String(o.priceModifier),
        })),
      })),
    });

    mock.updateOrderPayment(result.id, "paid", paymentMethod);

    setLastOrderNumber(result.orderNumber);
    setCart([]);
    mock.setCart([]);
    setShowPayment(false);
    setOrderComplete(true);
    setTimeout(() => setOrderComplete(false), 4000);
  };

  // ─── Render ──────────────────────────────────────────────────
  return (
    <div className="h-screen flex flex-col bg-cream overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 bg-white border-b border-dough flex items-center px-4 gap-4 shrink-0">
        <Link to="/" className="text-coffee hover:text-sesame transition-colors"><ArrowLeft size={22} /></Link>
        <div className="flex items-center gap-2">
          <Coffee size={22} className="text-coffee" />
          <span className="font-poppins font-semibold text-sesame text-sm">BagelBytes POS</span>
        </div>
        <div className="flex-1 max-w-xs mx-auto relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-gray" />
          <input
            type="text" placeholder="Search products..."
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-cream rounded-lg text-sm font-inter text-sesame placeholder:text-warm-gray focus:outline-none focus:ring-2 focus:ring-coffee/30"
          />
        </div>
        <div className="text-xs text-warm-gray font-inter flex items-center gap-1">
          <Clock size={14} />
          {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Category Sidebar */}
        <aside className="w-20 lg:w-52 bg-gradient-to-b from-coffee to-[#5A3D2B] flex flex-col shrink-0 overflow-y-auto no-scrollbar">
          <div className="p-2 lg:p-3 space-y-1">
            <button onClick={() => { setActiveCategory(null); setSearchQuery(""); }}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-inter transition-all ${activeCategory === null ? "bg-white/20 text-white border-l-4 border-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
              <ShoppingBag size={18} /><span className="hidden lg:inline">All Items</span>
            </button>
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.icon || ""] || Coffee;
              return (
                <button key={cat.id} onClick={() => { setActiveCategory(cat.id); setSearchQuery(""); }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-inter transition-all ${activeCategory === cat.id ? "bg-white/20 text-white border-l-4 border-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
                  <Icon size={18} /><span className="hidden lg:inline">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Product Grid */}
        <main className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredProducts.map((product) => (
              <motion.button key={product.id} whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (product.hasOptions) { setOptionsProductId(product.id); setSelectedOptions({}); }
                  else addToCart(product);
                }}
                className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-200 text-left overflow-hidden group">
                <div className="aspect-square overflow-hidden bg-cream">
                  <img src={product.image || "/images/bagel-plain.jpg"} alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                </div>
                <div className="p-3">
                  <h3 className="font-poppins font-medium text-sm text-sesame truncate">{product.name}</h3>
                  <p className="font-inter font-bold text-coffee mt-0.5">{formatPrice(parseFloat(product.price))}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </main>

        {/* Receipt Panel */}
        <aside className="w-80 xl:w-96 bg-white border-l border-dough flex flex-col shrink-0 hidden md:flex">
          <div className="flex border-b border-dough">
            {(["dine_in", "takeout"] as const).map((type) => (
              <button key={type} onClick={() => setOrderType(type)}
                className={`flex-1 py-3 text-sm font-inter font-medium capitalize transition-colors ${orderType === type ? "text-coffee border-b-2 border-coffee" : "text-warm-gray hover:text-sesame"}`}>
                {type.replace("_", "-")}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-warm-gray">
                <ShoppingBag size={40} className="mb-2 opacity-40" />
                <p className="text-sm font-inter">Cart is empty</p>
                <p className="text-xs">Tap a product to add</p>
              </div>
            ) : (
              <AnimatePresence>
                {cart.map((item) => (
                  <motion.div key={item.tempId} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                    className="bg-cream rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-inter font-medium text-sm text-sesame">{item.productName}</h4>
                        {item.options.length > 0 && (
                          <p className="text-xs text-warm-gray font-inter mt-0.5">{item.options.map((o) => o.choiceName).join(", ")}</p>
                        )}
                      </div>
                      <button onClick={() => removeItem(item.tempId)} className="text-warm-gray hover:text-bagel-error p-1"><Trash2 size={14} /></button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQuantity(item.tempId, -1)}
                          className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm hover:bg-dough transition-colors"><Minus size={14} /></button>
                        <span className="font-inter font-semibold text-sm w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.tempId, 1)}
                          className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm hover:bg-dough transition-colors"><Plus size={14} /></button>
                      </div>
                      <span className="font-inter font-bold text-sm text-coffee">
                        {formatPrice((item.unitPrice + item.options.reduce((s, o) => s + o.priceModifier, 0)) * item.quantity)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          <div className="border-t border-dough p-4 bg-cream/50">
            <div className="space-y-1.5 text-sm font-inter mb-3">
              <div className="flex justify-between text-warm-gray"><span>Subtotal</span><span>{formatPrice(cartTotals.subtotal)}</span></div>
              <div className="flex justify-between text-warm-gray"><span>Tax (8%)</span><span>{formatPrice(cartTotals.tax)}</span></div>
              <div className="flex justify-between font-bold text-sesame text-base pt-1 border-t border-dough"><span>Total</span><span>{formatPrice(cartTotals.total)}</span></div>
            </div>
            <button onClick={() => setShowPayment(true)} disabled={cart.length === 0}
              className="w-full h-12 bg-coffee text-white rounded-xl font-inter font-semibold text-sm hover:bg-[#5A3D2B] disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              Pay {formatPrice(cartTotals.total)}
            </button>
          </div>
        </aside>
      </div>

      {/* ─── Options Modal ────────────────────────────────────────*/}
      <AnimatePresence>
        {optionsProductId && productWithOptions && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center"
            onClick={() => setOptionsProductId(null)}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full md:w-[480px] md:rounded-2xl rounded-t-2xl max-h-[85vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-dough p-4 rounded-t-2xl z-10">
                <div className="w-10 h-1 bg-dough rounded-full mx-auto mb-3" />
                <div className="flex items-center gap-3">
                  <img src={productWithOptions.product.image || "/images/bagel-plain.jpg"} alt=""
                    className="w-14 h-14 rounded-lg object-cover" />
                  <div>
                    <h3 className="font-poppins font-semibold text-sesame">{productWithOptions.product.name}</h3>
                    <p className="text-coffee font-inter font-bold">{formatPrice(parseFloat(productWithOptions.product.price))}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-4">
                {productWithOptions.options.map((option) => (
                  <div key={option.id}>
                    <h4 className="font-inter font-semibold text-sm text-sesame mb-2">
                      {option.name} {option.required && <span className="text-bagel-error">*</span>}
                    </h4>
                    <div className="space-y-1.5">
                      {option.choices.map((choice) => {
                        const isSelected = selectedOptions[option.id]?.includes(choice.id);
                        return (
                          <button key={choice.id}
                            onClick={() => {
                              setSelectedOptions((prev) => {
                                const current = prev[option.id] || [];
                                if ((option.maxSelections ?? 1) === 1) return { ...prev, [option.id]: [choice.id] };
                                if (isSelected) return { ...prev, [option.id]: current.filter((id) => id !== choice.id) };
                                if (current.length >= (option.maxSelections ?? 1)) return prev;
                                return { ...prev, [option.id]: [...current, choice.id] };
                              });
                            }}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors ${isSelected ? "bg-coffee text-white" : "bg-cream hover:bg-dough text-sesame"}`}>
                            <span className="font-inter text-sm">{choice.name}</span>
                            {parseFloat(String(choice.priceModifier)) > 0 && (
                              <span className={`text-xs font-inter ${isSelected ? "text-white/80" : "text-warm-gray"}`}>+{formatPrice(parseFloat(String(choice.priceModifier)))}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="sticky bottom-0 bg-white border-t border-dough p-4">
                <button onClick={addWithOptions}
                  className="w-full h-12 bg-coffee text-white rounded-xl font-inter font-semibold hover:bg-[#5A3D2B] transition-colors">
                  Add to Order
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Payment Modal ────────────────────────────────────────*/}
      <AnimatePresence>
        {showPayment && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center"
            onClick={() => setShowPayment(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-md mx-4 p-6">
              <h2 className="font-poppins font-semibold text-xl text-sesame mb-4">Payment</h2>
              <div className="text-center mb-6">
                <p className="text-warm-gray font-inter text-sm">Total to pay</p>
                <p className="font-poppins font-bold text-3xl text-coffee">{formatPrice(cartTotals.total)}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[{ key: "cash" as const, label: "Cash", icon: Banknote }, { key: "card" as const, label: "Card", icon: CreditCard }, { key: "mobile" as const, label: "Mobile", icon: Smartphone }].map(({ key, label, icon: Icon }) => (
                  <button key={key} onClick={() => setPaymentMethod(key)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${paymentMethod === key ? "border-coffee bg-coffee/5 text-coffee" : "border-dough hover:border-coffee/30 text-warm-gray"}`}>
                    <Icon size={24} /><span className="font-inter text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowPayment(false)}
                  className="flex-1 h-12 border-2 border-dough rounded-xl font-inter font-medium text-warm-gray hover:bg-cream transition-colors">Cancel</button>
                <button onClick={processPayment}
                  className="flex-1 h-12 bg-coffee text-white rounded-xl font-inter font-semibold hover:bg-[#5A3D2B] transition-colors">Complete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Order Complete ───────────────────────────────────────*/}
      <AnimatePresence>
        {orderComplete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}
              className="bg-white rounded-2xl p-8 text-center max-w-sm mx-4">
              <div className="w-16 h-16 bg-bagel-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Receipt size={32} className="text-bagel-success" />
              </div>
              <h2 className="font-poppins font-bold text-2xl text-sesame mb-1">Order Paid!</h2>
              <p className="text-warm-gray font-inter text-sm mb-3">Order #{lastOrderNumber}</p>
              <p className="font-poppins font-bold text-xl text-coffee">{formatPrice(cartTotals.total)}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
