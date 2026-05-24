import { useState, useMemo } from "react";
import { Link } from "react-router";
import { useMock } from "@/hooks/useMock";
import {
  ArrowLeft, Coffee, Package, ShoppingBag, TrendingUp, DollarSign,
  Plus, ToggleLeft, ToggleRight, QrCode as QrCodeLucide, Trash2, ChefHat, LayoutDashboard
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const PIE_COLORS = ["#6F4E37", "#8B6914", "#4A3728", "#D4A574", "#42A5F5"];

function formatPrice(n: number) { return `$${n.toFixed(2)}`; }

type Tab = "products" | "orders" | "tables" | "reports";

export default function AdminDashboard() {
  const mock = useMock();
  const categories = mock.categories;
  const products = mock.products;
  const orders = mock.orders;
  const tables = mock.tables;
  const summary = mock.todaySummary;

  const [activeTab, setActiveTab] = useState<Tab>("products");
  const [newTableName, setNewTableName] = useState("");
  const [newTableArea, setNewTableArea] = useState("");

  const categorySales = useMemo(() =>
    categories.map((cat, i) => ({
      name: cat.name,
      value: orders.filter((o) => o.status !== "cancelled").flatMap((o) => o.items).filter((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product?.categoryId === cat.id;
      }).reduce((sum, item) => sum + parseFloat(item.subtotal), 0),
      color: PIE_COLORS[i % PIE_COLORS.length],
    })).filter((c) => c.value > 0)
  , [categories, orders, products]);

  const hourlySales = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      hour: `${i + 7}am`,
      sales: orders.filter((o) => {
        const h = new Date(o.createdAt).getHours();
        return h === i + 7 && o.paymentStatus === "paid";
      }).reduce((s, o) => s + parseFloat(o.total), 0),
    }))
  , [orders]);

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: "products", label: "Products", icon: Package },
    { key: "orders", label: "Orders", icon: ShoppingBag },
    { key: "tables", label: "Tables", icon: QrCodeLucide },
    { key: "reports", label: "Reports", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-cream">
      <header className="h-14 bg-white border-b border-dough flex items-center px-4 gap-3 sticky top-0 z-40">
        <Link to="/" className="text-coffee hover:text-sesame"><ArrowLeft size={20} /></Link>
        <LayoutDashboard size={20} className="text-coffee" />
        <h1 className="font-poppins font-semibold text-sesame text-sm">Admin Dashboard</h1>
        <div className="ml-auto flex items-center gap-4 text-xs font-inter text-warm-gray">
          <span className="flex items-center gap-1"><Coffee size={12} /> {products.length} products</span>
          <span className="flex items-center gap-1"><ShoppingBag size={12} /> {orders.length} orders</span>
        </div>
      </header>

      <div className="flex">
        <aside className="w-52 bg-white border-r border-dough min-h-[calc(100vh-56px)] sticky top-14">
          <nav className="p-3 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-inter font-medium transition-colors ${activeTab === tab.key ? "bg-coffee text-white" : "text-warm-gray hover:bg-cream hover:text-sesame"}`}>
                  <Icon size={16} />{tab.label}
                </button>
              );
            })}
            <div className="pt-4 mt-4 border-t border-dough">
              <Link to="/pos" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-inter font-medium text-warm-gray hover:bg-cream hover:text-sesame transition-colors">
                <ChefHat size={16} />Open POS
              </Link>
            </div>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-card">
              <div className="flex items-center justify-between mb-2"><span className="text-warm-gray text-xs font-inter">Today's Sales</span><DollarSign size={16} className="text-bagel-success" /></div>
              <p className="font-poppins font-bold text-xl text-sesame">{formatPrice(summary.totalSales)}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-card">
              <div className="flex items-center justify-between mb-2"><span className="text-warm-gray text-xs font-inter">Total Orders</span><ShoppingBag size={16} className="text-bagel-blue" /></div>
              <p className="font-poppins font-bold text-xl text-sesame">{summary.totalOrders}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-card">
              <div className="flex items-center justify-between mb-2"><span className="text-warm-gray text-xs font-inter">Pending</span><AlertIcon /></div>
              <p className="font-poppins font-bold text-xl text-bagel-warning">{summary.pendingOrders}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-card">
              <div className="flex items-center justify-between mb-2"><span className="text-warm-gray text-xs font-inter">Products</span><Package size={16} className="text-coffee" /></div>
              <p className="font-poppins font-bold text-xl text-sesame">{products.length}</p>
            </div>
          </div>

          {/* Products Tab */}
          {activeTab === "products" && (
            <div className="bg-white rounded-xl shadow-card overflow-hidden">
              <div className="p-4 border-b border-dough flex items-center justify-between">
                <h2 className="font-poppins font-semibold text-sesame">Products</h2>
                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-coffee text-white rounded-lg text-sm font-inter font-medium hover:bg-[#5A3D2B]">
                  <Plus size={14} /> Add Product
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-inter">
                  <thead className="bg-cream/50 text-warm-gray"><tr>
                    <th className="text-left px-4 py-3 font-medium">Image</th>
                    <th className="text-left px-4 py-3 font-medium">Name</th>
                    <th className="text-left px-4 py-3 font-medium">Category</th>
                    <th className="text-left px-4 py-3 font-medium">Price</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr></thead>
                  <tbody className="divide-y divide-dough/50">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-cream/30">
                        <td className="px-4 py-2"><img src={product.image || "/images/bagel-plain.jpg"} alt="" className="w-10 h-10 rounded-lg object-cover" /></td>
                        <td className="px-4 py-2 text-sesame font-medium">{product.name}</td>
                        <td className="px-4 py-2 text-warm-gray">{categories.find((c) => c.id === product.categoryId)?.name}</td>
                        <td className="px-4 py-2 text-coffee font-bold">{formatPrice(parseFloat(product.price))}</td>
                        <td className="px-4 py-2">
                          <button onClick={() => mock.toggleProductActive(product.id)}>
                            {product.active ? <ToggleRight size={22} className="text-bagel-success" /> : <ToggleLeft size={22} className="text-warm-gray" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div className="bg-white rounded-xl shadow-card overflow-hidden">
              <div className="p-4 border-b border-dough"><h2 className="font-poppins font-semibold text-sesame">Recent Orders</h2></div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-inter">
                  <thead className="bg-cream/50 text-warm-gray"><tr>
                    <th className="text-left px-4 py-3 font-medium">Order #</th>
                    <th className="text-left px-4 py-3 font-medium">Type</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                    <th className="text-left px-4 py-3 font-medium">Payment</th>
                    <th className="text-left px-4 py-3 font-medium">Total</th>
                    <th className="text-left px-4 py-3 font-medium">Time</th>
                  </tr></thead>
                  <tbody className="divide-y divide-dough/50">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-cream/30">
                        <td className="px-4 py-3 font-medium text-sesame">{order.orderNumber}</td>
                        <td className="px-4 py-3 text-warm-gray capitalize">{order.orderType.replace("_", "-")}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            order.status === "pending" ? "bg-bagel-warning/10 text-bagel-warning" :
                            order.status === "preparing" ? "bg-bagel-blue/10 text-bagel-blue" :
                            order.status === "ready" ? "bg-bagel-success/10 text-bagel-success" :
                            order.status === "served" ? "bg-coffee/10 text-coffee" :
                            "bg-bagel-error/10 text-bagel-error"
                          }`}>{order.status}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs ${order.paymentStatus === "paid" ? "text-bagel-success" : "text-bagel-warning"}`}>{order.paymentStatus}</span>
                        </td>
                        <td className="px-4 py-3 text-coffee font-bold">{formatPrice(parseFloat(order.total || "0"))}</td>
                        <td className="px-4 py-3 text-warm-gray text-xs">{new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tables Tab */}
          {activeTab === "tables" && (
            <div>
              <div className="bg-white rounded-xl shadow-card p-4 mb-4">
                <h3 className="font-poppins font-semibold text-sesame mb-3">Add Table</h3>
                <div className="flex gap-3">
                  <input type="text" placeholder="Table name" value={newTableName} onChange={(e) => setNewTableName(e.target.value)}
                    className="flex-1 px-4 py-2 bg-cream rounded-lg text-sm font-inter focus:outline-none focus:ring-2 focus:ring-coffee/30" />
                  <input type="text" placeholder="Area" value={newTableArea} onChange={(e) => setNewTableArea(e.target.value)}
                    className="w-40 px-4 py-2 bg-cream rounded-lg text-sm font-inter focus:outline-none focus:ring-2 focus:ring-coffee/30" />
                  <button onClick={() => { if (newTableName) { mock.addTable(newTableName, newTableArea); setNewTableName(""); setNewTableArea(""); } }}
                    className="px-4 py-2 bg-coffee text-white rounded-lg text-sm font-inter font-medium hover:bg-[#5A3D2B]"><Plus size={16} /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {tables.map((table) => (
                  <div key={table.id} className="bg-white rounded-xl shadow-card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-poppins font-semibold text-sesame">{table.name}</h4>
                      <button onClick={() => mock.deleteTable(table.id)} className="text-warm-gray hover:text-bagel-error"><Trash2 size={14} /></button>
                    </div>
                    <p className="text-warm-gray text-xs font-inter mb-3">{table.area || "No area"}</p>
                    <div className="bg-white p-2 rounded-lg border border-dough flex justify-center">
                      {/* QR placeholder - styled div since react-qr-code may not be installed */}
                      <div className="w-24 h-24 bg-cream rounded-lg flex items-center justify-center text-[8px] text-center text-warm-gray font-mono leading-tight p-1">
                        <div>
                          <QrCodePlaceholder size={20} className="mx-auto mb-1 text-coffee" />
                          /menu/{table.id}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reports Tab */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-card p-4">
                  <h3 className="font-poppins font-semibold text-sesame mb-4">Sales by Hour</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={hourlySales}>
                      <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v: number) => formatPrice(v)} />
                      <Bar dataKey="sales" fill="#6F4E37" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-white rounded-xl shadow-card p-4">
                  <h3 className="font-poppins font-semibold text-sesame mb-4">Sales by Category</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={categorySales} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name }) => name}>
                        {categorySales.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                      </Pie>
                      <Tooltip formatter={(v: number) => formatPrice(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function AlertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF9800" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function QrCodePlaceholder({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="5" height="5" x="3" y="3" rx="1" /><rect width="5" height="5" x="16" y="3" rx="1" /><rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" /><path d="M3 12h.01" /><path d="M12 3h.01" /><path d="M12 16v.01" /><path d="M16 12h1" /><path d="M21 12v.01" /><path d="M12 21v-1" />
    </svg>
  );
}
