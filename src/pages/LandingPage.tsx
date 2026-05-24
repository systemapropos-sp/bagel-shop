import { Link } from "react-router";
import { motion } from "framer-motion";
import { Monitor, QrCode, Tablet, ChefHat, LayoutDashboard, Coffee } from "lucide-react";

const interfaces = [
  {
    title: "POS Terminal",
    description: "Cashier interface for processing orders on PC or tablet",
    icon: Monitor,
    path: "/pos",
    color: "bg-coffee",
  },
  {
    title: "QR Menu",
    description: "Customer menu accessed by scanning a QR code",
    icon: QrCode,
    path: "/menu/1",
    color: "bg-bagel-success",
  },
  {
    title: "Self-Order Kiosk",
    description: "Touchscreen ordering station for customers",
    icon: Tablet,
    path: "/kiosk",
    color: "bg-bagel-blue",
  },
  {
    title: "Kitchen Display",
    description: "Real-time order queue for kitchen staff",
    icon: ChefHat,
    path: "/kitchen",
    color: "bg-bagel-warning",
  },
  {
    title: "Admin Dashboard",
    description: "Manage products, orders, and reports",
    icon: LayoutDashboard,
    path: "/admin",
    color: "bg-sesame",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="flex items-center justify-center gap-3 mb-3">
          <Coffee size={36} className="text-coffee" />
          <h1 className="font-poppins font-bold text-4xl text-sesame">BagelBytes</h1>
        </div>
        <p className="text-warm-gray font-inter">Complete Restaurant POS System</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl w-full">
        {interfaces.map((iface, i) => {
          const Icon = iface.icon;
          return (
            <motion.div
              key={iface.path}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Link
                to={iface.path}
                className="block bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 h-full"
              >
                <div className={`${iface.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                  <Icon size={24} className="text-white" />
                </div>
                <h2 className="font-poppins font-semibold text-lg text-sesame mb-1">
                  {iface.title}
                </h2>
                <p className="text-warm-gray text-sm font-inter">
                  {iface.description}
                </p>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <p className="text-warm-gray text-xs mt-8 font-inter">
        Select an interface to get started
      </p>
    </div>
  );
}
