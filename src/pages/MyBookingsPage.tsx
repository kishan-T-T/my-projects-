import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";
import { Calendar, MapPin, Car, ChevronRight, Package, Trash2, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { vehicles } from "../data/vehicles";
import { supabase, isSupabaseConfigured } from "../utils/supabaseClient";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const fetchBookings = async () => {
    setIsLoading(true);
    let currentUser: any = null;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        currentUser = session.user;
        setUser(currentUser);

        // Fetch bookings matching strictly user_id from Supabase
        const { data, error } = await supabase
          .from("bookings")
          .select("*")
          .eq("user_id", currentUser.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        // Map database response to component expectations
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
        setUser(null);
        setBookings([]);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    
    // Listen to potential auth updates
    window.addEventListener("ukt_auth_change", fetchBookings);
    return () => {
      window.removeEventListener("ukt_auth_change", fetchBookings);
    };
  }, []);

  const getVehicleName = (id: string) => {
    return vehicles.find(v => v.id === parseInt(id))?.name || "Vehicle not selected";
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return "bg-green-100 text-green-700 border border-green-200";
      case "completed":
        return "bg-blue-100 text-blue-700 border border-blue-200";
      case "cancelled":
        return "bg-red-100 text-red-700 border border-red-200";
      default:
        return "bg-amber-100 text-amber-700 border border-amber-200"; // Pending
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO
        title="My Bookings"
        description="Access and review your booking details, travel history, pending approvals, and scheduled trips with Umesh Krishna Travels."
      />
      <Navbar />
      
      <section className="pt-28 pb-12 bg-navy">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2 font-serif">My Bookings</h1>
            <p className="text-white/70">View and manage your travel history</p>
          </div>
          {null}
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-6">
          {isLoading ? (
            <div className="text-center py-20 flex flex-col items-center justify-center bg-white rounded-3xl border border-slate-200">
              <Loader2 className="w-10 h-10 text-gold animate-spin mb-4" />
              <p className="text-slate-500">Retrieving your travel history...</p>
            </div>
          ) : bookings.length > 0 ? (
            <div className="space-y-6">
              {bookings.map((booking) => (
                <div key={booking.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-gold/10 text-gold p-2 rounded-lg">
                          {booking.bookingType === "tour" ? <Package className="w-5 h-5" /> : <Car className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{booking.bookingType.replace('_', ' ')}</p>
                          <h3 className="font-bold text-navy">Booking ID: {booking.id}</h3>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                        <p className="text-xs text-slate-400 mt-1">
                          Booked on {new Date(booking.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-500">
                          <MapPin className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase">Pickup & Drop</span>
                        </div>
                        <p className="text-sm font-medium text-navy">{booking.pickup || "Not specified"}</p>
                        <p className="text-sm font-medium text-navy">{booking.drop}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-500">
                          <Calendar className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase">Date & Time</span>
                        </div>
                        <p className="text-sm font-medium text-navy">{booking.date}</p>
                        <p className="text-sm font-medium text-navy">{booking.time}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-500">
                          <Car className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase">Vehicle</span>
                        </div>
                        <p className="text-sm font-medium text-navy">{getVehicleName(booking.vehicle)}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-500">
                          <span className="text-xs font-bold uppercase tracking-wider">Estimated Price</span>
                        </div>
                        <p className="text-xl font-bold text-gold">₹{Math.round(booking.estimatedPrice)}</p>
                      </div>
                    </div>

                    {booking.notes && (
                      <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-xs text-slate-500 font-bold uppercase mb-1">Notes</p>
                        <p className="text-sm text-slate-600 italic">{booking.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200 animate-fadeIn">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Car className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-navy mb-2">No Bookings Found</h3>
              <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                You haven't made any bookings yet. Start your journey by booking a ride or a tour package.
              </p>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 bg-gold text-navy px-8 py-3 rounded-full font-semibold hover:bg-gold-light transition-all shadow-lg shadow-gold/20"
              >
                Book Now
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}