import { Routes, Route } from "react-router";
import LandingPage from "@/pages/LandingPage";
import PosTerminal from "@/pages/PosTerminal";
import QrMenu from "@/pages/QrMenu";
import Kiosk from "@/pages/Kiosk";
import KitchenDisplay from "@/pages/KitchenDisplay";
import AdminDashboard from "@/pages/AdminDashboard";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/pos" element={<PosTerminal />} />
      <Route path="/menu/:tableId" element={<QrMenu />} />
      <Route path="/kiosk" element={<Kiosk />} />
      <Route path="/kitchen" element={<KitchenDisplay />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
