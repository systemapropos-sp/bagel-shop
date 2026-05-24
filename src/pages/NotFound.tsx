import { Link } from "react-router";
import { Coffee, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center text-center px-4">
      <Coffee size={48} className="text-coffee mb-4" />
      <h1 className="font-poppins font-bold text-4xl text-sesame mb-2">404</h1>
      <p className="text-warm-gray font-inter mb-6">Page not found</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-coffee text-white rounded-xl font-inter font-medium text-sm hover:bg-[#5A3D2B] transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Home
      </Link>
    </div>
  );
}
