import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { 
  User, 
  Phone, 
  MapPin, 
  ShieldAlert, 
  Heart,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  Loader2,
  Sparkles,
  Compass,
  ArrowRight
} from "lucide-react";
import { supabase } from "../utils/supabaseClient";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredVehicle, setPreferredVehicle] = useState("Premium");
  const [state, setState] = useState("Karnataka");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");

  const redirectTarget = searchParams.get("redirect") || "/";

  useEffect(() => {
    const checkAuthAndPreFill = async () => {
      setIsPageLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) {
          navigate(`/auth?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
          return;
        }

        setUserId(session.user.id);
        setUserEmail(session.user.email || "");

        const metadataName = session.user.user_metadata?.full_name || "";
        setFullName(metadataName);

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();

        if (!error && profile) {
          if (profile.full_name) setFullName(profile.full_name);
          if (profile.phone) setPhone(profile.phone);
          if (profile.preferred_vehicle) setPreferredVehicle(profile.preferred_vehicle);
          if (profile.city) setState(profile.city);
          if (profile.emergency_phone) setEmergencyPhone(profile.emergency_phone);
          if (profile.onboarded) {
            setSuccessMessage("Reviewing your current preferences. You can update them below.");
          }
        }
      } catch (err) {
        console.error("Error pre-filling onboarding details:", err);
      } finally {
        setIsPageLoading(false);
      }
    };

    checkAuthAndPreFill();
  }, [navigate]);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (step === 1) {
      if (!fullName.trim()) { setErrorMessage("Please enter your full name."); return; }
      if (!phone.trim()) { setErrorMessage("Please enter your mobile phone number."); return; }
      if (phone.trim().length < 8) { setErrorMessage("Please enter a valid phone number."); return; }
      setStep(2);
    }
  };

  const handlePrevStep = () => { setErrorMessage(""); setStep(1); };

  const handleSubmitOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    if (!emergencyPhone.trim()) { setErrorMessage("Please enter an emergency contact number."); setIsLoading(false); return; }
    if (emergencyPhone.trim().length < 8) { setErrorMessage("Please enter a valid emergency contact number."); setIsLoading(false); return; }

    try {
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: userId,
          email: userEmail,
          full_name: fullName,
          phone: phone,
          city: state,
          preferred_vehicle: preferredVehicle,
          emergency_phone: emergencyPhone,
          onboarded: true
        });

      if (error) throw error;

      window.dispatchEvent(new Event("ukt_auth_change"));
      setStep(3);
    } catch (err: any) {
      console.error("Onboarding submission error:", err);
      if (err.code === "42501") {
        setErrorMessage("Permission denied. Please contact support or try signing out and back in.");
      } else {
        setErrorMessage(err.message || "An error occurred while saving your profile. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const vehiclesList = [
    { id: "Hatchback", label: "Hatchback", desc: "Compact & budget-friendly rides", icon: "🚗" },
    { id: "Sedan", label: "Executive Sedan", desc: "Comfortable standard transport", icon: "🚘" },
    { id: "SUV", label: "Spacious SUV", desc: "Perfect for families & extra luggage", icon: "🚙" },
    { id: "Premium", label: "Premium Luxury", desc: "First-class VIP travel experience", icon: "👑" }
  ];

  const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Andaman & Nicobar Islands", "Chandigarh", "Dadra & Nagar Haveli and Daman & Diu",
    "Delhi", "Jammu & Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
  ];

  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-navy text-white flex flex-col justify-between">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center pt-28 pb-12 px-6">
          <Loader2 className="w-12 h-12 text-gold animate-spin mb-4" />
          <p className="text-white/60 font-medium animate-pulse">Initializing your profile...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy text-white flex flex-col justify-between relative overflow-hidden">
      <SEO
        title="Setup Your Travel Preferences"
        description="Configure your travel onboarding details, vehicle preferences, and emergency contact details for rapid one-click cab booking."
      />
      <Navbar />

      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-gold/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-amber-500/5 rounded-full blur-[150px] pointer-events-none" />

      <main className="flex-grow pt-32 pb-20 flex items-center justify-center px-6 z-10">
        <div className="w-full max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl relative">

          {/* Progress Tracker */}
          <div className="mb-10">
            <ol className="flex items-center w-full text-xs font-bold uppercase tracking-wider text-white/50 gap-2 md:gap-4">
              <li className={`flex items-center gap-2 ${step >= 1 ? "text-gold" : ""}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step > 1 ? "bg-gold text-navy" : "border border-gold text-gold"}`}>
                  {step > 1 ? "✓" : "1"}
                </span>
                <span className="hidden sm:inline">Contact</span>
              </li>
              <li className="flex-grow h-px bg-white/10" />
              <li className={`flex items-center gap-2 ${step >= 2 ? "text-gold" : ""}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step > 2 ? "bg-gold text-navy" : step === 2 ? "border border-gold text-gold" : "border border-white/20"}`}>
                  {step > 2 ? "✓" : "2"}
                </span>
                <span className="hidden sm:inline">Preferences</span>
              </li>
              <li className="flex-grow h-px bg-white/10" />
              <li className={`flex items-center gap-2 ${step === 3 ? "text-gold" : ""}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step === 3 ? "border-gold text-gold" : "border-white/20"}`}>
                  3
                </span>
                <span className="hidden sm:inline">Welcome</span>
              </li>
            </ol>
          </div>

          {errorMessage && (
            <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex gap-3 items-center">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
              <p className="text-sm text-red-200">{errorMessage}</p>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 bg-gold/10 border border-gold/20 rounded-2xl p-4 flex gap-3 items-center">
              <Sparkles className="w-5 h-5 text-gold shrink-0" />
              <p className="text-sm text-gold/90 font-medium">{successMessage}</p>
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <form onSubmit={handleNextStep} className="space-y-6">
              <div className="text-left mb-8">
                <h1 className="text-3xl font-bold tracking-tight font-serif text-white">Let's Get Acquainted</h1>
                <p className="text-white/60 text-sm mt-2">Introduce yourself to set up your secure travel profile.</p>
              </div>

              <div className="space-y-5 text-left">
                <div>
                  <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full pl-12 pr-4 min-h-[48px] bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all text-white text-base"
                      required
                      autoComplete="name"
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-white/40 mt-1">Prefilled from registration.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">Mobile Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full pl-12 pr-4 min-h-[48px] bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all text-white text-base"
                      required
                      autoComplete="tel"
                    />
                  </div>
                  <p className="text-xs text-white/40 mt-1">Used for coordinating pickups & drivers.</p>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gold hover:bg-gold-light text-navy min-h-[50px] rounded-xl font-bold transition-all duration-300 shadow-lg shadow-gold/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 mt-8 cursor-pointer text-base"
              >
                Continue to Preferences
                <ChevronRight className="w-5 h-5" />
              </button>
            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleSubmitOnboarding} className="space-y-6">
              <div className="text-left mb-8">
                <h1 className="text-3xl font-bold tracking-tight font-serif text-white">Your Travel Preferences</h1>
                <p className="text-white/60 text-sm mt-2">Tailor your default booking choices for faster orders.</p>
              </div>

              <div className="space-y-6 text-left">
                {/* Vehicle Selection */}
                <div>
                  <span className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-3">Preferred Vehicle Class</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {vehiclesList.map((vehicle) => {
                      const isSelected = preferredVehicle === vehicle.id;
                      return (
                        <button
                          key={vehicle.id}
                          type="button"
                          onClick={() => setPreferredVehicle(vehicle.id)}
                          className={`p-4 rounded-2xl border text-left transition-all duration-300 flex items-start gap-3.5 cursor-pointer ${
                            isSelected
                              ? "bg-gold/10 border-gold shadow-lg shadow-gold/5"
                              : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                          }`}
                        >
                          <span className="text-2xl mt-0.5">{vehicle.icon}</span>
                          <div>
                            <p className={`font-bold text-sm ${isSelected ? "text-gold" : "text-white"}`}>{vehicle.label}</p>
                            <p className="text-xs text-white/60 mt-1 leading-relaxed">{vehicle.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* State Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">State</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold shrink-0 z-10" />
                      <select
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full pl-12 pr-4 min-h-[48px] bg-[#22223b] border border-white/10 rounded-xl outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 text-white text-base appearance-none cursor-pointer"
                      >
                        {indianStates.map((s) => (
                          <option key={s} value={s} className="bg-[#22223b] text-white">{s}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/40 text-xs">▼</div>
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div>
                    <label className="block text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">Emergency Phone</label>
                    <div className="relative">
                      <Heart className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-400 shrink-0" />
                      <input
                        type="tel"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        placeholder="e.g. +91 98765 43211"
                        className="w-full pl-12 pr-4 min-h-[48px] bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all text-white text-base"
                        required
                        autoComplete="tel"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white min-h-[50px] rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer text-base"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-[2] bg-gold hover:bg-gold-light text-navy min-h-[50px] rounded-xl font-bold transition-all duration-300 shadow-lg shadow-gold/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed text-base cursor-pointer"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <> Complete Setup <ArrowRight className="w-5 h-5" /> </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="text-center py-6 space-y-6">
              <div className="w-20 h-20 bg-gold/10 border-2 border-gold rounded-full flex items-center justify-center mx-auto mb-2 text-gold animate-bounce">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight font-serif text-white">Profile Complete!</h1>
                <p className="text-gold font-bold text-sm tracking-wider uppercase">Welcome to UK Travels</p>
                <p className="text-white/60 text-sm max-w-md mx-auto pt-2 leading-relaxed">
                  Your travel profile is configured. We've saved your state as <strong className="text-white">{state}</strong> and your preferred vehicle as <strong className="text-white">{preferredVehicle}</strong>.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left max-w-md mx-auto space-y-3.5">
                <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2.5">
                  <span className="text-white/50">Name:</span>
                  <span className="font-bold text-white">{fullName}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2.5">
                  <span className="text-white/50">Mobile:</span>
                  <span className="font-semibold text-white">{phone}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/50">Emergency:</span>
                  <span className="font-semibold text-white">{emergencyPhone}</span>
                </div>
              </div>

              <button
                onClick={() => navigate(redirectTarget)}
                className="w-full max-w-md bg-gold hover:bg-gold-light text-navy min-h-[50px] rounded-xl font-bold transition-all duration-300 shadow-lg shadow-gold/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 mx-auto cursor-pointer text-base"
              >
                <Compass className="w-5 h-5" />
                Go to Dashboard
              </button>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}