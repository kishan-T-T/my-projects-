import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import { 
  Calendar, 
  MapPin, 
  Car, 
  ChevronRight, 
  Package, 
  Loader2, 
  User, 
  Mail, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Compass, 
  LogOut,
  CalendarDays
} from "lucide-react";
import { vehicles } from "../data/vehicles";
import { supabase, isSupabaseConfigured, secureSignOut } from "../utils/supabaseClient";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profileName, setProfileName] = useState("");
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");

  const checkIsUpcoming = (bookingDateStr: string, bookingStatus: string) => {
    const status = bookingStatus.toLowerCase();
    if (status === "cancelled" || status === "completed") {
      return false;
    }
    
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const bookingDate = new Date(bookingDateStr);
      // Validate date
      if (isNaN(bookingDate.getTime())) return true; // Fallback to upcoming if parse fails
      
      return bookingDate >= today;
    } catch (e) {
      return true;
    }
  };

  const fetchUserProfileAndBookings = async () => {
    setIsLoading(true);
    let currentUser: any = null;



    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        currentUser = session.user;

        // Fetch profile record
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", currentUser.id)
          .single();

        // Guard redirect for real users: if no profile exists or standard user not onboarded
        if (!profile || (!profile.is_admin && !profile.onboarded)) {
          navigate("/onboarding?redirect=/profile");
          return;
        }

        const mergedUser = {
          ...currentUser,
          ...profile
        };
        setUser(mergedUser);
        setProfileName(profile?.full_name || currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || "User");

        // Fetch bookings matching strictly user_id for complete security and no undefined or errors
        const { data, error } = await supabase
          .from("bookings")
          .select("*")
          .eq("user_id", currentUser.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const mappedData = (data || []).map((b: any) => ({
          id: b.id,
          bookingType: b.booking_type,
          pickup: b.pickup,
          drop: b.drop,
          date: b.date,
          time: b.time,
          vehicle: b.vehicle,
          name: b.name,
          email: b.email,
          phone: b.phone,
          notes: b.notes,
          tourId: b.tour_id,
          status: b.status,
          timestamp: b.created_at,
          estimatedPrice: parseFloat(b.estimated_price || 0)
        }));

        setBookings(mappedData);
      } else {
        navigate("/auth?redirect=/profile");
      }
    } catch (error) {
      console.error("Error fetching profile details:", error);
      navigate("/auth");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfileAndBookings();
    
    window.addEventListener("ukt_auth_change", fetchUserProfileAndBookings);
    return () => {
      window.removeEventListener("ukt_auth_change", fetchUserProfileAndBookings);
    };
  }, []);

  const handleSignOut = async () => {
    setUser(null);

    try {
      await secureSignOut();
    } catch (error) {
      console.error("Error during secure sign out:", error);
    } finally {
      navigate("/");
    }
  };

  const getVehicleName = (id: string) => {
    return vehicles.find(v => v.id === parseInt(id))?.name || "Vehicle not selected";
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return "bg-blue-100 text-blue-700 border border-blue-200"; // Confirmed (Blue)
      case "completed":
        return "bg-green-100 text-green-700 border border-green-200"; // Completed (Green)
      case "cancelled":
        return "bg-red-100 text-red-700 border border-red-200"; // Cancelled (Red)
      default:
        return "bg-amber-100 text-amber-700 border border-amber-200"; // Pending (Yellow)
    }
  };

  // Divide bookings
  const upcomingBookings = bookings.filter(b => checkIsUpcoming(b.date, b.status));
  const pastBookings = bookings.filter(b => !checkIsUpcoming(b.date, b.status));
  const displayBookings = activeTab === "upcoming" ? upcomingBookings : pastBookings;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center pt-28 pb-12">
          <Loader2 className="w-12 h-12 text-gold animate-spin mb-4" />
          <p className="text-slate-500 font-medium animate-pulse">Loading profile credentials...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO
        title="My Profile"
        description="Manage your personal profile, preferred vehicles, emergency contact information, and travel details in your customer portal."
      />
      <Navbar />
      
      {/* Profile Banner */}
      <section className="pt-28 pb-20 bg-navy relative overflow-hidden">
        <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-gold/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              {/* Circular Avatar */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-gold to-amber-400 text-navy font-bold text-4xl flex items-center justify-center border-4 border-white/20 shadow-lg">
                {profileName.charAt(0).toUpperCase()}
              </div>
              
              <div>
                <h1 className="text-3xl font-bold text-white mb-2 font-serif">Welcome, {profileName}!</h1>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-white/70">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-gold" />
                    {user?.email}
                  </span>
                  <span className="w-1.5 h-1.5 bg-white/25 rounded-full hidden md:inline-block" />
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-gold" />
                    Member Since: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "Recent"}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 cursor-pointer text-sm shrink-0"
            >
              <LogOut className="w-4 h-4 text-red-400" />
              Sign Out
            </button>

          </div>
        </div>
      </section>

      {/* Profile Content */}
      <section className="py-12 -mt-8">
        <div className="max-w-6xl mx-auto px-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Quick Stats Widget */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-navy font-bold text-lg mb-6 font-serif border-b pb-3">Travel Summary</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Total Reservations</span>
                    <span className="font-bold text-navy text-lg">{bookings.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Upcoming Trips</span>
                    <span className="font-bold text-gold text-lg">{upcomingBookings.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Archived Trips</span>
                    <span className="font-bold text-navy text-lg">{pastBookings.length}</span>
                  </div>
                </div>
              </div>

              {/* Premium Traveler Profile Card */}
              {user && user.onboarded && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm text-left">
                  <h3 className="text-navy font-bold text-base mb-4 font-serif border-b pb-2.5 flex items-center gap-2">
                    <User className="w-4 h-4 text-gold" />
                    Traveler Profile
                  </h3>
                  
                  <div className="space-y-3.5 text-xs text-slate-600">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Full Name</span>
                      <span className="font-semibold text-navy block mt-0.5">{user.full_name || "Not Specified"}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Contact Number</span>
                      <span className="font-semibold text-navy block mt-0.5">{user.phone || "Not Specified"}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Primary Starting City</span>
                      <span className="font-semibold text-navy block mt-0.5">{user.city || "Not Specified"}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Preferred Vehicle</span>
                      <span className="font-bold text-gold block mt-0.5">{user.preferred_vehicle || "Not Specified"}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Emergency Contact</span>
                      <span className="font-semibold text-navy block mt-0.5">{user.emergency_phone || "Not Specified"}</span>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 bg-green-50 text-green-700 font-bold px-2.5 py-2 rounded-xl text-[10px] border border-green-100">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-green-600" />
                        Verified Premium Status
                      </div>

                      <Link
                        to="/onboarding"
                        className="text-[10px] text-center font-bold text-gold hover:text-gold-dark hover:underline transition-all block py-1"
                      >
                        Edit Travel Preferences
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              <Link
                to="/book"
                className="w-full bg-gold hover:bg-gold-light text-navy py-4 rounded-2xl font-bold transition-all duration-300 shadow-lg shadow-gold/20 flex items-center justify-center gap-2 hover:-translate-y-0.5 text-center"
              >
                <Compass className="w-5 h-5" />
                Book New Journey
              </Link>
            </div>

            {/* Travel History Tabs and Content */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Elegant Tab Headers */}
              <div className="bg-white p-2 rounded-2xl border border-slate-200 flex gap-2 shadow-sm">
                <button
                  onClick={() => setActiveTab("upcoming")}
                  className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all text-sm flex items-center justify-center gap-2 ${
                    activeTab === "upcoming"
                      ? "bg-navy text-white shadow-md"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  Upcoming Travels
                  {upcomingBookings.length > 0 && (
                    <span className="bg-gold text-navy text-xs px-2 py-0.5 rounded-full font-bold">
                      {upcomingBookings.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab("past")}
                  className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all text-sm flex items-center justify-center gap-2 ${
                    activeTab === "past"
                      ? "bg-navy text-white shadow-md"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  Past & Archived
                  {pastBookings.length > 0 && (
                    <span className="bg-slate-200 text-slate-700 text-xs px-2 py-0.5 rounded-full font-bold">
                      {pastBookings.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Bookings List */}
              {displayBookings.length > 0 ? (
                <div className="space-y-6">
                  {displayBookings.map((booking) => (
                    <div 
                      key={booking.id} 
                      className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow relative"
                    >
                      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gold" />
                      
                      <div className="p-6 md:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                          <div className="flex items-center gap-3">
                            <div className="bg-gold/10 text-gold p-2.5 rounded-2xl border border-gold/20">
                              {booking.bookingType === "tour" ? <Package className="w-5 h-5" /> : <Car className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{booking.bookingType.replace('_', ' ')}</p>
                              <h3 className="font-bold text-navy text-lg">Booking ID: {booking.id}</h3>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end">
                            <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${getStatusColor(booking.status)}`}>
                              {booking.status}
                            </span>
                            <p className="text-xs text-slate-400 mt-1.5">
                              Booked on {new Date(booking.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-slate-400">
                              <MapPin className="w-4 h-4 text-gold" />
                              <span className="text-xs font-bold uppercase tracking-wider">Route Details</span>
                            </div>
                            <p className="text-sm font-semibold text-navy">{booking.pickup || "Custom Package"}</p>
                            <p className="text-sm text-slate-500 flex items-center gap-1">
                              <ChevronRight className="w-3.5 h-3.5 text-gold shrink-0 rotate-90 sm:rotate-0" />
                              {booking.drop}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-slate-400">
                              <Calendar className="w-4 h-4 text-gold" />
                              <span className="text-xs font-bold uppercase tracking-wider">Date & Time</span>
                            </div>
                            <p className="text-sm font-semibold text-navy">{booking.date}</p>
                            <p className="text-sm text-slate-500">{booking.time}</p>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-slate-400">
                              <Car className="w-4 h-4 text-gold" />
                              <span className="text-xs font-bold uppercase tracking-wider">Vehicle Selected</span>
                            </div>
                            <p className="text-sm font-semibold text-navy">{getVehicleName(booking.vehicle)}</p>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-slate-400">
                              <span className="text-xs font-bold uppercase tracking-wider">Estimated Fare</span>
                            </div>
                            <p className="text-2xl font-bold text-gold">₹{Math.round(booking.estimatedPrice)}</p>
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left">
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Trip Instructions</p>
                            <p className="text-sm text-slate-600 italic">"{booking.notes}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm animate-fadeIn">
                  <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Compass className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-navy mb-2">No Bookings Found</h3>
                  <p className="text-slate-500 mb-8 max-w-sm mx-auto text-sm">
                    {activeTab === "upcoming" 
                      ? "You do not have any active travel reservations planned. Let's arrange a journey!"
                      : "No past travel bookings exist for this account."
                    }
                  </p>
                  {activeTab === "upcoming" && (
                    <Link
                      to="/book"
                      className="inline-flex items-center gap-2 bg-gold text-navy px-8 py-3 rounded-full font-semibold hover:bg-gold-light transition-all shadow-lg shadow-gold/20"
                    >
                      Book a Ride Now
                      <ChevronRight className="w-5 h-5" />
                    </Link>
                  )}
                </div>
              )}

            </div>

          </div>

        </div>
      </section>

      <Footer />
    </div>
  );
}
