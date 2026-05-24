import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Coffee } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  // For the POS system, redirect back to landing
  useEffect(() => {
    navigate("/");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center">
      <Coffee size={48} className="text-coffee mb-4" />
      <h1 className="font-poppins font-bold text-2xl text-sesame">BagelBytes</h1>
      <p className="text-warm-gray font-inter text-sm mt-2">Redirecting...</p>
    </div>
  );
}
