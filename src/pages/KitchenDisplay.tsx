import { useEffect } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useMock } from "@/hooks/useMock";
import { ChefHat, ArrowLeft, Clock, Utensils, Package, AlertCircle } from "lucide-react";

const STATUS_COLORS = { pending: "border-bagel-warning", preparing: "border-bagel-blue", ready: "border-bagel-success" };
const STATUS_LABELS = { pending: "Start", preparing: "Ready", ready: "Served" };
const STATUS_BG = { pending: "bg-bagel-warning", preparing: "bg-bagel-blue", ready: "bg-bagel-success" };

export default function KitchenDisplay() {
  const mock = useMock();
  const orders = mock.orders;

  const columns = [
    { status: "pending" as const, label: "New Orders", icon: AlertCircle },
    { status: "preparing" as const, label: "Preparing", icon: Utensils },
    { status: "ready" as const, label: "Ready", icon: Package },
  ];

  // Auto-refresh every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => window.dispatchEvent(new Event("mock-refresh")), 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-sesame text-white">
      <header className="h-14 bg-black/20 flex items-center px-4 gap-4 shrink-0">
        <Link to="/" className="text-white/60 hover:text-white"><ArrowLeft size={20} /></Link>
        <ChefHat size={22} className="text-bagel-warning" />
        <h1 className="font-poppins font-semibold text-sm">Kitchen Display</h1>
        <div className="ml-auto flex items-center gap-4 text-xs font-inter text-white/60">
          <span>{orders.filter((o) => ["pending", "preparing", "ready"].includes(o.status)).length} active orders</span>
          <span className="flex items-center gap-1"><Clock size={12} /> Auto-refresh</span>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-3 gap-2 p-2 overflow-hidden">
        {columns.map((col) => {
          const items = orders.filter((o) => o.status === col.status);
          const Icon = col.icon;

          return (
            <div key={col.status} className="flex flex-col bg-black/10 rounded-xl overflow-hidden">
              <div className="p-3 flex items-center gap-2 border-b border-white/10">
                <Icon size={16} className={col.status === "pending" ? "text-bagel-warning" : col.status === "preparing" ? "text-bagel-blue" : "text-bagel-success"} />
                <span className="font-poppins font-semibold text-sm">{col.label}</span>
                <span className="ml-auto bg-white/10 px-2 py-0.5 rounded-full text-xs font-inter">{items.length}</span>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2 no-scrollbar">
                <AnimatePresence>
                  {items.map((order) => {
                    const minsAgo = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000);
                    return (
                      <motion.div key={order.id} layout initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                        className={`bg-white rounded-lg p-3 border-l-4 ${STATUS_COLORS[col.status]} ${minsAgo > 10 ? "animate-pulse" : ""}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-poppins font-bold text-sesame text-lg">#{order.orderNumber}</span>
                          <span className={`text-xs font-inter font-medium px-2 py-0.5 rounded-full ${minsAgo > 10 ? "bg-bagel-error/10 text-bagel-error" : minsAgo > 5 ? "bg-bagel-warning/10 text-bagel-warning" : "bg-bagel-success/10 text-bagel-success"}`}>
                            {minsAgo}m
                          </span>
                        </div>
                        <p className="text-warm-gray text-xs font-inter capitalize mb-1">{order.orderType.replace("_", " ")} {order.tableId && `\u00B7 Table ${order.tableId}`}</p>
                        <div className="text-xs text-warm-gray font-inter mb-2 space-y-0.5">
                          {order.items.slice(0, 4).map((item) => (
                            <div key={item.id} className="flex justify-between">
                              <span className="text-sesame">{item.quantity}x {item.productName}</span>
                              {item.options.length > 0 && <span className="text-[10px]">{item.options.map((o) => o.choiceName).join(", ")}</span>}
                            </div>
                          ))}
                          {order.items.length > 4 && <p className="text-[10px] text-warm-gray">+{order.items.length - 4} more items</p>}
                        </div>
                        <button
                          onClick={() => {
                            const nextStatus = col.status === "pending" ? "preparing" : col.status === "preparing" ? "ready" : "served";
                            mock.updateOrderStatus(order.id, nextStatus);
                          }}
                          className={`w-full py-2.5 rounded-lg text-white font-inter font-semibold text-sm ${STATUS_BG[col.status]} hover:opacity-90 transition-opacity`}>
                          {STATUS_LABELS[col.status]}
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
