import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, User, LogIn, AlertCircle, UserPlus } from "lucide-react";
import { supabase } from "../utils/supabaseClient";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const redirectUrl = searchParams.get("redirect");
  const unauthorized = searchParams.get("unauthorized");

  useEffect(() => {
    if (unauthorized) {
      setErrorMessage("Access denied. Please authenticate with appropriate privileges.");
    }
  }, [unauthorized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });

        if (error) throw error;

        if (data?.user) {
          if (data.user.identities && data.user.identities.length === 0) {
            setErrorMessage("This email is already registered.");
          } else {
            setSuccessMessage("Account created! Please check your email to verify.");
            setName("");
            setEmail("");
            setPassword("");
          }
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data?.user) {
          setSuccessMessage("Logged in successfully! Redirecting...");
          // Navigate after a short delay — do NOT return early, let finally run first
          setTimeout(() => {
            navigate(redirectUrl && redirectUrl.startsWith("/") ? redirectUrl : "/");
          }, 1000);
        }
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      const msg = err.message || "";
      if (msg.toLowerCase().includes("invalid login credentials")) {
        setErrorMessage("Invalid email or password. Please try again.");
      } else if (msg.toLowerCase().includes("rate limit")) {
        setErrorMessage("Too many attempts. Please wait a moment and try again.");
      } else {
        setErrorMessage(msg || "An authentication error occurred.");
      }
    } finally {
      // Always runs — this is what stops the spinner
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy text-white flex flex-col justify-between relative overflow-hidden">
      <SEO
        title={isSignUp ? "Create Account" : "Sign In"}
        description="Sign up or log in to your Umesh Krishna Travels account to access personalized booking details, estimated rates, and complete travel logs."
      />
      <Navbar />

      {/* Background Blobs */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-gold/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-red-500/5 rounded-full blur-[150px] pointer-events-none" />

      <main className="flex-grow pt-32 pb-16 flex items-center justify-center px-6 z-10">
        <div className="w-full max-w-md bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl relative">

          {/* Tab Selectors */}
          <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1 mb-8">
            <button
              type="button"
              onClick={() => { setIsSignUp(false); setErrorMessage(""); setSuccessMessage(""); }}
              className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                !isSignUp ? "bg-gold text-navy shadow-md font-bold" : "text-white/60 hover:text-white"
              }`}
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsSignUp(true); setErrorMessage(""); setSuccessMessage(""); }}
              className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isSignUp ? "bg-gold text-navy shadow-md font-bold" : "text-white/60 hover:text-white"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Create Account
            </button>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold tracking-tight font-serif text-white flex items-center justify-center gap-2">
              {isSignUp ? "Join UK Travels" : "Welcome Back"}
            </h2>
            <p className="text-white/60 text-sm mt-2">
              {isSignUp ? "Embark on elite luxury travel experiences" : "Access your secure traveler portal"}
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 items-center">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <p className="text-sm text-red-200 flex-grow leading-relaxed">{errorMessage}</p>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 bg-green-500/15 border border-green-500/30 rounded-xl p-4 flex gap-3 items-center">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-ping shrink-0" />
              <p className="text-sm text-green-300 font-medium">{successMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all text-white text-sm"
                    required={isSignUp}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="username"
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all text-white text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? "Min. 6 characters" : "••••••••"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all text-white text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gold hover:bg-gold-light text-navy py-3.5 rounded-xl font-bold transition-all duration-300 shadow-lg shadow-gold/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-6 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isSignUp ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                  {isSignUp ? "Create Account" : "Sign In"}
                </>
              )}
            </button>
          </form>

        </div>
      </main>

      <Footer />
    </div>
  );
}