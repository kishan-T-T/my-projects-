import { useNavigate } from "react-router-dom";
import { Compass, Home, ArrowLeft } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-navy text-white flex flex-col justify-between relative overflow-hidden">
      <Navbar />

      {/* Decorative Spheres */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-gold/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-amber-500/5 rounded-full blur-[150px] pointer-events-none" />

      <main className="flex-grow pt-32 pb-20 flex items-center justify-center px-6 z-10">
        <div className="w-full max-w-xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl text-center relative">
          
          {/* Compass Icon */}
          <div className="w-24 h-24 bg-gold/10 border-2 border-gold rounded-full flex items-center justify-center mx-auto mb-8 text-gold animate-pulse">
            <Compass className="w-12 h-12" />
          </div>

          <h1 className="text-8xl font-bold tracking-tight font-serif text-gold">404</h1>
          <h2 className="text-2xl font-semibold tracking-tight font-serif text-white mt-4">Journey Off the Map</h2>
          
          <p className="text-white/60 text-sm max-w-md mx-auto mt-4 leading-relaxed">
            The page you are looking for has been moved, renamed, or is temporarily unavailable. Let us navigate you back to your desired destination.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <button
              onClick={() => navigate(-1)}
              className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white min-h-[50px] rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </button>

            <button
              onClick={() => navigate("/")}
              className="flex-1 bg-gold hover:bg-gold-light text-navy min-h-[50px] rounded-xl font-bold transition-all duration-300 shadow-lg shadow-gold/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 cursor-pointer text-sm"
            >
              <Home className="w-4 h-4" />
              Return Home
            </button>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
