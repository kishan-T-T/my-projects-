import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import {
  MapPin, Calendar, Clock, Car, ArrowRight, Check, Phone,
  Loader2, X, CheckCircle2, Copy, IndianRupee
} from "lucide-react";
import { locations } from "../data/routes";
import { vehicles } from "../data/vehicles";
import { tours } from "../data/tours";
import { supabase } from "../utils/supabaseClient";

const steps = [
  { id: 1, name: "Trip Details" },
  { id: 2, name: "Vehicle" },
  { id: 3, name: "Contact" },
  { id: 4, name: "Confirm" },
];

export default function BookPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [user, setUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationData, setConfirmationData] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    bookingType: "one_way",
    pickup: "",
    drop: "",
    date: "",
    time: "",
    vehicle: "",
    name: "",
    email: "",
    phone: "",
    notes: "",
    tourId: "",
  });

  useEffect(() => {
    const checkUserAuth = async () => {
      setIsAuthLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          setFormData((prev) => ({
            ...prev,
            name: prev.name || session.user.user_metadata?.full_name || "",
            email: prev.email || session.user.email || "",
          }));
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Auth error:", err);
      } finally {
        setIsAuthLoading(false);
      }
    };
    checkUserAuth();
  }, []);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`, { replace: true });
    }
  }, [user, isAuthLoading, navigate]);

  useEffect(() => {
    const tourId = searchParams.get("tour");
    const type = searchParams.get("type");
    const pickup = searchParams.get("pickup");
    const drop = searchParams.get("drop");
    const date = searchParams.get("date");
    const time = searchParams.get("time");
    const vehicle = searchParams.get("vehicle");

    setFormData((prev) => {
      const updated = { ...prev };
      if (tourId) {
        const t = tours.find((t) => t.id === parseInt(tourId));
        if (t) {
          updated.bookingType = "tour";
          updated.drop = t.name;
          updated.tourId = tourId;
          updated.notes = `Booking for ${t.name} package.`;
        }
      } else {
        if (type) updated.bookingType = type;
        if (drop) updated.drop = drop;
      }
      if (pickup) updated.pickup = pickup;
      if (date) updated.date = date;
      if (time) updated.time = time;
      if (vehicle) updated.vehicle = vehicle;
      return updated;
    });
  }, [searchParams]);

  const calculatePrice = () => {
    if (formData.bookingType === "tour" && formData.tourId) {
      const t = tours.find((t) => t.id === parseInt(formData.tourId));
      return t ? t.price : 0;
    }
    if (!formData.pickup || !formData.drop || !formData.vehicle) return 0;
    const v = vehicles.find((v) => v.id === parseInt(formData.vehicle));
    if (!v) return 0;
    const distance = Math.floor(Math.random() * 300) + 50;
    return v.minimumCharge + distance * v.perKm * 0.8;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const currentYear = new Date().getFullYear();
    const bookingId = `UKT-${currentYear}-${String(Math.floor(Math.random() * 100000)).padStart(5, "0")}`;
    const estimatedPrice = calculatePrice();

    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const { error } = await supabase.from("bookings").insert({
        id: bookingId,
        user_id: authUser?.id || null,
        booking_type: formData.bookingType,
        pickup: formData.pickup,
        drop: formData.drop,
        date: formData.date,
        time: formData.time,
        vehicle: formData.vehicle,
        name: formData.name,
        email: formData.email || null,
        phone: formData.phone,
        notes: formData.notes || null,
        tour_id: formData.tourId || null,
        status: "Pending",
        estimated_price: estimatedPrice,
      });
      if (error) throw error;

      setConfirmationData({
        bookingId,
        estimatedPrice,
        ...formData,
        vehicleName: vehicles.find((v) => v.id === parseInt(formData.vehicle))?.name ?? "—",
      });

      // Reset form
      setCurrentStep(1);
      setFormData({
        bookingType: "one_way",
        pickup: "",
        drop: "",
        date: "",
        time: "",
        vehicle: "",
        name: formData.name,
        email: formData.email,
        phone: "",
        notes: "",
        tourId: "",
      });
    } catch (err: any) {
      console.error("Booking error:", err);
      setErrorMessage(`Error submitting booking: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (!confirmationData) return;
    navigator.clipboard.writeText(confirmationData.bookingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-navy text-white flex flex-col justify-between">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-gold animate-spin mb-3" />
          <p className="text-white/60 text-sm animate-pulse">Securing your connection...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-navy text-white flex flex-col justify-between">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-gold animate-spin mb-3" />
          <p className="text-white/60 text-sm animate-pulse">Redirecting to login...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SEO
        title="Book Your Cab Online"
        description="Rent a car or book a taxi online in Udupi & Manipal. Get customized quotes, select your preferred vehicle, and secure your travels in few simple steps."
      />
      <Navbar />

      {/* Error Modal */}
      {errorMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 animate-fadeIn">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setErrorMessage(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-red-100">
            <div className="bg-red-500 px-6 py-5 text-white text-center relative">
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="absolute right-4 top-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <h2 className="text-xl font-bold">Submission Failed</h2>
              <p className="text-red-100 text-sm mt-1">We couldn't process your booking at this moment.</p>
            </div>
            <div className="px-6 py-6 space-y-4">
              <p className="text-sm text-slate-600 text-center leading-relaxed">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="w-full bg-navy text-white py-3 rounded-xl font-semibold text-sm hover:bg-navy/90 transition-all cursor-pointer text-center"
              >
                Close & Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmationData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setConfirmationData(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl">

            {/* Green header */}
            <div className="bg-emerald-500 px-6 py-5 text-white text-center relative">
              <button
                onClick={() => setConfirmationData(null)}
                className="absolute right-4 top-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <CheckCircle2 className="w-10 h-10 mx-auto mb-2" />
              <h2 className="text-xl font-bold">Booking Confirmed!</h2>
              <p className="text-emerald-100 text-sm mt-1">Your request has been submitted successfully.</p>
            </div>

            {/* Ticket body */}
            <div className="px-6 py-5 space-y-4">

              {/* Booking ID */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Booking ID</p>
                  <p className="font-mono font-bold text-navy text-lg mt-0.5">{confirmationData.bookingId}</p>
                </div>
                <button
                  onClick={handleCopyId}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>

              {/* Divider with dots */}
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded-full bg-slate-100 border border-slate-200 -ml-8" />
                <div className="flex-1 border-t-2 border-dashed border-slate-200" />
                <div className="w-4 h-4 rounded-full bg-slate-100 border border-slate-200 -mr-8" />
              </div>

              {/* Trip details grid */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <TicketRow label="From" value={confirmationData.pickup} />
                <TicketRow label="To" value={confirmationData.drop} />
                <TicketRow label="Date" value={confirmationData.date} />
                <TicketRow label="Time" value={confirmationData.time} />
                <TicketRow label="Vehicle" value={confirmationData.vehicleName} />
                <TicketRow label="Type" value={confirmationData.bookingType.replace("_", " ").toUpperCase()} />
                <TicketRow label="Name" value={confirmationData.name} />
                <TicketRow label="Phone" value={confirmationData.phone} />
              </div>

              {/* Price */}
              <div className="bg-gold/10 border border-gold/30 rounded-xl px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-600">
                  <IndianRupee className="w-4 h-4 text-gold" />
                  <span className="text-sm font-medium">Estimated Price</span>
                </div>
                <span className="text-xl font-bold text-gold">
                  ₹{Math.round(confirmationData.estimatedPrice).toLocaleString("en-IN")}
                </span>
              </div>

              {/* Note */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700">
                Our team will call you at <span className="font-semibold">{confirmationData.phone}</span> to confirm and discuss payment.
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-5 flex gap-3">
              <a
                href="tel:9353075628"
                className="flex-1 flex items-center justify-center gap-2 bg-navy text-white py-3 rounded-xl font-semibold text-sm hover:bg-navy/90 transition-all cursor-pointer text-center"
              >
                <Phone className="w-4 h-4" />
                Call Us
              </a>
              <button
                type="button"
                onClick={() => {
                  setConfirmationData(null);
                  navigate("/my-bookings");
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-gold text-navy py-3 rounded-xl font-semibold text-sm hover:bg-yellow-400 transition-all cursor-pointer"
              >
                <Car className="w-4 h-4" />
                My Bookings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <section className="pt-28 pb-8 bg-navy">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">Book Your Ride</h1>
          <p className="text-white/70">Simple steps to book your taxi</p>
        </div>
      </section>

      {/* Step Progress */}
      <section className="py-8 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  currentStep >= step.id ? "bg-gold text-navy" : "bg-slate-200 text-slate-500"
                }`}>
                  {currentStep > step.id ? <Check className="w-5 h-5" /> : step.id}
                </div>
                <span className={`ml-2 text-sm font-medium hidden sm:inline ${
                  currentStep >= step.id ? "text-navy" : "text-slate-500"
                }`}>
                  {step.name}
                </span>
                {index < steps.length - 1 && (
                  <div className={`w-8 md:w-16 h-0.5 mx-2 ${currentStep > step.id ? "bg-gold" : "bg-slate-200"}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Form */}
      <section className="py-12 bg-white">
        <div className="max-w-3xl mx-auto px-6">
          <form onSubmit={handleSubmit}>

            {/* Step 1: Trip Details */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Booking Type</label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {["one_way", "round_trip", "local", "airport", "tour"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, bookingType: type })}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                          formData.bookingType === type
                            ? "bg-gold text-navy"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Pickup Location *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gold" />
                      <select
                        value={formData.pickup}
                        onChange={(e) => setFormData({ ...formData, pickup: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none"
                        required
                      >
                        <option value="">Select Pickup</option>
                        {locations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Drop Location *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                      {formData.bookingType === "tour" && formData.tourId ? (
                        <input
                          type="text"
                          value={formData.drop}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 outline-none cursor-not-allowed"
                          readOnly
                        />
                      ) : (
                        <select
                          value={formData.drop}
                          onChange={(e) => setFormData({ ...formData, drop: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none"
                          required
                        >
                          <option value="">Select Drop</option>
                          {locations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Pickup Date *</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gold" />
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Pickup Time *</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gold" />
                      <input
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none"
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  disabled={!formData.pickup || !formData.drop || !formData.date || !formData.time}
                  className="w-full flex items-center justify-center gap-2 bg-navy text-white py-4 rounded-lg font-semibold hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Next: Select Vehicle <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Step 2: Vehicle */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-navy">Select Your Vehicle</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vehicles.map((vehicle) => (
                    <div
                      key={vehicle.id}
                      onClick={() => setFormData({ ...formData, vehicle: vehicle.id.toString() })}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        formData.vehicle === vehicle.id.toString()
                          ? "border-gold bg-gold/5"
                          : "border-slate-200 hover:border-gold/50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <img src={vehicle.image} alt={vehicle.name} className="w-20 h-16 object-cover rounded-lg" />
                        <div>
                          <h3 className="font-bold text-navy">{vehicle.name}</h3>
                          <p className="text-sm text-slate-500">{vehicle.seats} Seats | {vehicle.acType}</p>
                          <p className="text-gold font-bold">₹{vehicle.perKm}/km</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4">
                  <button type="button" onClick={() => setCurrentStep(1)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-lg font-semibold hover:bg-slate-200">Back</button>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    disabled={!formData.vehicle}
                    className="flex-1 flex items-center justify-center gap-2 bg-navy text-white py-4 rounded-lg font-semibold hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next: Your Details <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Contact */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-navy">Your Contact Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Special Instructions</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none resize-none"
                    placeholder="Any special requirements..."
                  />
                </div>
                <div className="flex gap-4">
                  <button type="button" onClick={() => setCurrentStep(2)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-lg font-semibold hover:bg-slate-200">Back</button>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(4)}
                    disabled={!formData.name || !formData.phone}
                    className="flex-1 flex items-center justify-center gap-2 bg-navy text-white py-4 rounded-lg font-semibold hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next: Confirm <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Confirm */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-navy">Confirm Your Booking</h2>
                <div className="bg-slate-50 rounded-xl p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      ["Trip Type", formData.bookingType.replace("_", " ").toUpperCase()],
                      ["Date & Time", `${formData.date} at ${formData.time}`],
                      ["From", formData.pickup],
                      ["To", formData.drop],
                      ["Vehicle", vehicles.find((v) => v.id === parseInt(formData.vehicle))?.name ?? "—"],
                      ["Name", formData.name],
                      ["Phone", formData.phone],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="font-semibold text-navy">{value}</p>
                      </div>
                    ))}
                    <div>
                      <p className="text-sm text-slate-500">Estimated Price</p>
                      <p className="font-bold text-gold text-xl">₹{Math.round(calculatePrice()).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gold/10 border border-gold/30 rounded-xl p-4 text-sm text-slate-600">
                  Our team will call you at <span className="font-semibold text-navy">{formData.phone}</span> to confirm and discuss payment.
                </div>

                <div className="flex gap-4">
                  <button type="button" onClick={() => setCurrentStep(3)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-lg font-semibold hover:bg-slate-200">Back</button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 flex items-center justify-center gap-2 bg-gold text-navy py-4 rounded-lg font-semibold hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isSubmitting
                      ? <><Loader2 className="w-5 h-5 animate-spin" /> Submitting...</>
                      : <><Check className="w-5 h-5" /> Confirm Booking</>}
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-12 p-6 bg-navy rounded-xl text-center">
            <p className="text-white/80 mb-4">Prefer to book over phone?</p>

            <a
              href="tel:9353075628"
              className="inline-flex items-center gap-2 bg-gold text-navy px-8 py-3 rounded-full font-semibold hover:bg-yellow-400 transition-all"
            >
              <Phone className="w-5 h-5" />
              Call 9353075628
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// Small helper for ticket rows
function TicketRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 uppercase tracking-wider">{label}</p>
      <p className="font-semibold text-slate-800 text-sm mt-0.5 truncate">{value}</p>
    </div>
  );
}