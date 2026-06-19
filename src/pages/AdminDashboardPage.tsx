import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, BookOpen, Clock, CheckCircle2, IndianRupee,
  User, Phone, Mail, MapPin, Calendar, Car, Eye,
  Trash2, X, RefreshCw, CheckCheck, XCircle, Loader2,
  MessageSquare, InboxIcon
} from "lucide-react";
import { supabase } from "../utils/supabaseClient";
import { vehicles } from "../data/vehicles";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SEO from "../components/SEO";

type Tab = "bookings" | "messages";

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("bookings");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Bookings state
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [actionBookingId, setActionBookingId] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, revenue: 0 });

  // Messages state
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
  const [msgSearchQuery, setMsgSearchQuery] = useState("");
  const [msgStatusFilter, setMsgStatusFilter] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);

  // Custom Confirm Modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const getVehicleName = (id: string) =>
    vehicles.find((v) => v.id === parseInt(id))?.name ?? "Unknown Vehicle";

  const calculateStats = (data: any[]) => {
    setStats({
      total: data.length,
      pending: data.filter((b) => b.status?.toLowerCase() === "pending").length,
      confirmed: data.filter((b) => b.status?.toLowerCase() === "confirmed").length,
      revenue: data
        .filter((b) => b.status?.toLowerCase() !== "cancelled")
        .reduce((sum, b) => sum + parseFloat(b.estimated_price || 0), 0),
    });
  };

  const loadBookings = async () => {
    setIsLoadingBookings(true);
    try {
      const { data, error } = await supabase
        .from("bookings").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      setBookings(data || []);
      calculateStats(data || []);
    } catch (err) {
      console.error("Failed to load bookings:", err);
    } finally {
      setIsLoadingBookings(false);
    }
  };

  const loadMessages = async () => {
    setIsLoadingMessages(true);
    try {
      const { data, error } = await supabase
        .from("contact_messages").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      setMessages(data || []);
      setUnreadCount((data || []).filter((m: any) => m.status === "unread").length);
    } catch (err) {
      console.error("Failed to load messages:", err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const checkAuth = async () => {
    setIsCheckingAuth(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/auth"); return; }
      const { data: profile, error } = await supabase
        .from("profiles").select("is_admin").eq("id", session.user.id).single();
      if (error || !profile?.is_admin) { navigate("/profile"); return; }
      await Promise.all([loadBookings(), loadMessages()]);
    } catch {
      navigate("/auth");
    } finally {
      setIsCheckingAuth(false);
    }
  };

  useEffect(() => { checkAuth(); }, []);

  const handleUpdateStatus = async (bookingId: string, newStatus: string) => {
    setIsUpdatingStatus(true);
    setActionBookingId(bookingId);
    try {
      const { error } = await supabase
        .from("bookings").update({ status: newStatus }).eq("id", bookingId);
      if (error) throw error;
      const updated = bookings.map((b) => b.id === bookingId ? { ...b, status: newStatus } : b);
      setBookings(updated);
      calculateStats(updated);
      if (selectedBooking?.id === bookingId) setSelectedBooking({ ...selectedBooking, status: newStatus });
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setIsUpdatingStatus(false);
      setActionBookingId(null);
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Delete Booking",
      message: "Are you sure you want to delete this booking permanently? This action cannot be undone.",
      onConfirm: async () => {
        try {
          const { error } = await supabase.from("bookings").delete().eq("id", bookingId);
          if (error) throw error;
          const filtered = bookings.filter((b) => b.id !== bookingId);
          setBookings(filtered);
          calculateStats(filtered);
          if (selectedBooking?.id === bookingId) setSelectedBooking(null);
        } catch (err) {
          console.error("Failed to delete booking:", err);
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const handleMarkMessage = async (msgId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("contact_messages").update({ status: newStatus }).eq("id", msgId);
      if (error) throw error;
      const updated = messages.map((m) => m.id === msgId ? { ...m, status: newStatus } : m);
      setMessages(updated);
      setUnreadCount(updated.filter((m) => m.status === "unread").length);
      if (selectedMessage?.id === msgId) setSelectedMessage({ ...selectedMessage, status: newStatus });
    } catch (err) {
      console.error("Failed to update message:", err);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Delete Message",
      message: "Are you sure you want to delete this message permanently? This action cannot be undone.",
      onConfirm: async () => {
        try {
          const { error } = await supabase.from("contact_messages").delete().eq("id", msgId);
          if (error) throw error;
          const filtered = messages.filter((m) => m.id !== msgId);
          setMessages(filtered);
          setUnreadCount(filtered.filter((m) => m.status === "unread").length);
          if (selectedMessage?.id === msgId) setSelectedMessage(null);
        } catch (err) {
          console.error("Failed to delete message:", err);
        } finally {
          setConfirmModal(null);
        }
      }
    });
  };

  const filteredBookings = bookings.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      b.id?.toLowerCase().includes(q) || b.name?.toLowerCase().includes(q) ||
      b.phone?.toLowerCase().includes(q) || b.email?.toLowerCase().includes(q) ||
      b.pickup?.toLowerCase().includes(q) || b.drop?.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || b.status?.toLowerCase() === statusFilter;
    const matchType = typeFilter === "all" || b.booking_type?.toLowerCase() === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const filteredMessages = messages.filter((m) => {
    const q = msgSearchQuery.toLowerCase();
    const matchSearch =
      m.name?.toLowerCase().includes(q) || m.phone?.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q) || m.message?.toLowerCase().includes(q);
    const matchStatus = msgStatusFilter === "all" || m.status === msgStatusFilter;
    return matchSearch && matchStatus;
  });

  const statusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "confirmed": return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "completed": return "bg-blue-500/15 text-blue-400 border-blue-500/30";
      case "cancelled": return "bg-rose-500/15 text-rose-400 border-rose-500/30";
      default: return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    }
  };

  const msgBadge = (status: string) => {
    switch (status) {
      case "replied": return "bg-blue-500/15 text-blue-400 border-blue-500/30";
      case "read": return "bg-white/10 text-white/40 border-white/20";
      default: return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    }
  };

  const subjectLabel: Record<string, string> = {
    general: "General Inquiry", booking: "Booking Request",
    complaint: "Complaint", feedback: "Feedback", partnership: "Partnership"
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-navy text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-gold animate-spin mx-auto mb-3" />
          <p className="text-white/50 text-sm">Verifying credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy text-white flex flex-col">
      <SEO
        title="Admin Dashboard"
        description="Administrator management panel for Umesh Krishna Travels. Update, approve, cancel bookings and messages."
      />
      <Navbar />

      <main className="flex-grow pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto w-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-serif text-white">
              Admin <span className="text-gold">Dashboard</span>
            </h1>
            <p className="text-white/50 text-sm mt-1">Manage bookings and messages in real-time.</p>
          </div>
          <button
            onClick={() => { loadBookings(); loadMessages(); }}
            disabled={isLoadingBookings || isLoadingMessages}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${(isLoadingBookings || isLoadingMessages) ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Bookings", value: stats.total, color: "text-white", icon: <BookOpen className="w-5 h-5" /> },
            { label: "Pending", value: stats.pending, color: "text-amber-400", icon: <Clock className="w-5 h-5" /> },
            { label: "Confirmed", value: stats.confirmed, color: "text-emerald-400", icon: <CheckCircle2 className="w-5 h-5" /> },
            { label: "Est. Revenue", value: `₹${Math.round(stats.revenue).toLocaleString("en-IN")}`, color: "text-gold", icon: <IndianRupee className="w-5 h-5" /> },
          ].map((card) => (
            <div key={card.label} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/40">{card.label}</p>
                <span className={`${card.color} opacity-40`}>{card.icon}</span>
              </div>
              <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1 mb-6 w-full md:w-fit">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "bookings" ? "bg-gold text-navy" : "text-white/60 hover:text-white"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Bookings
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === "bookings" ? "bg-navy/20 text-navy" : "bg-white/10 text-white/60"}`}>
              {bookings.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("messages")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "messages" ? "bg-gold text-navy" : "text-white/60 hover:text-white"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Messages
            {unreadCount > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === "messages" ? "bg-navy/20 text-navy" : "bg-amber-500 text-white"}`}>
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* ── BOOKINGS TAB ── */}
        {activeTab === "bookings" && (
          <>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-3 items-center">
              <div className="relative w-full md:flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, ID, location..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold text-white text-sm transition-all"
                />
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                  className="flex-1 md:flex-none bg-white/5 border border-white/10 px-3 py-2.5 rounded-xl text-sm text-white/80 outline-none focus:border-gold cursor-pointer">
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
                  className="flex-1 md:flex-none bg-white/5 border border-white/10 px-3 py-2.5 rounded-xl text-sm text-white/80 outline-none focus:border-gold cursor-pointer">
                  <option value="all">All Types</option>
                  <option value="one_way">One Way</option>
                  <option value="round_trip">Round Trip</option>
                  <option value="local">Local</option>
                  <option value="airport">Airport</option>
                  <option value="tour">Tour</option>
                </select>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              {isLoadingBookings ? (
                <div className="py-24 text-center">
                  <Loader2 className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
                  <p className="text-white/40 text-sm">Loading bookings...</p>
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="py-20 text-center">
                  <BookOpen className="w-10 h-10 text-white/10 mx-auto mb-3" />
                  <p className="text-white/40 text-sm">No bookings found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/10 text-white/40 text-[11px] uppercase tracking-wider">
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Route</th>
                        <th className="py-3 px-4">Date & Time</th>
                        <th className="py-3 px-4">Vehicle</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                      {filteredBookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-white/[0.03] transition-all">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-white/90 text-sm">{booking.name}</p>
                            <p className="text-xs text-white/40 mt-0.5">{booking.phone}</p>
                          </td>
                          <td className="py-3.5 px-4 max-w-[180px]">
                            <p className="text-white/80 text-xs truncate">{booking.pickup}</p>
                            <p className="text-white/40 text-xs truncate mt-0.5">→ {booking.drop}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="text-white/80 text-xs">{booking.date}</p>
                            <p className="text-white/40 text-xs mt-0.5">{booking.time}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-white/70 text-xs">{getVehicleName(booking.vehicle)}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-gold whitespace-nowrap">
                            ₹{Math.round(parseFloat(booking.estimated_price || 0)).toLocaleString("en-IN")}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full border ${statusBadge(booking.status)}`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button onClick={() => setSelectedBooking(booking)} title="View"
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-gold hover:text-navy text-white/60 transition-all cursor-pointer">
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, "Confirmed")}
                                disabled={(isUpdatingStatus && actionBookingId === booking.id) || booking.status?.toLowerCase() === "confirmed"}
                                title="Approve"
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/20 text-white/60 hover:text-emerald-400 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed">
                                {isUpdatingStatus && actionBookingId === booking.id
                                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  : <CheckCheck className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, "Cancelled")}
                                disabled={(isUpdatingStatus && actionBookingId === booking.id) || booking.status?.toLowerCase() === "cancelled"}
                                title="Cancel"
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-amber-500/20 text-white/60 hover:text-amber-400 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed">
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => handleDeleteBooking(booking.id)} title="Delete"
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-400 transition-all cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            {!isLoadingBookings && filteredBookings.length > 0 && (
              <p className="text-xs text-white/30 mt-3 text-right">
                Showing {filteredBookings.length} of {bookings.length} bookings
              </p>
            )}
          </>
        )}

        {/* ── MESSAGES TAB ── */}
        {activeTab === "messages" && (
          <>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-3 items-center">
              <div className="relative w-full md:flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  value={msgSearchQuery}
                  onChange={(e) => setMsgSearchQuery(e.target.value)}
                  placeholder="Search name, phone, message..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-gold text-white text-sm transition-all"
                />
              </div>
              <select value={msgStatusFilter} onChange={(e) => setMsgStatusFilter(e.target.value)}
                className="w-full md:w-auto bg-white/5 border border-white/10 px-3 py-2.5 rounded-xl text-sm text-white/80 outline-none focus:border-gold cursor-pointer">
                <option value="all">All Messages</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
              </select>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              {isLoadingMessages ? (
                <div className="py-24 text-center">
                  <Loader2 className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
                  <p className="text-white/40 text-sm">Loading messages...</p>
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="py-20 text-center">
                  <InboxIcon className="w-10 h-10 text-white/10 mx-auto mb-3" />
                  <p className="text-white/40 text-sm">No messages found</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {filteredMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-4 px-5 py-4 hover:bg-white/[0.03] transition-all ${msg.status === "unread" ? "border-l-2 border-amber-400" : ""}`}
                    >
                      {/* Avatar */}
                      <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center shrink-0 text-sm font-bold text-white/60">
                        {msg.name?.[0]?.toUpperCase() ?? "?"}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-white/90 text-sm">{msg.name}</p>
                          <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border ${msgBadge(msg.status)}`}>
                            {msg.status}
                          </span>
                          <span className="text-[10px] bg-white/5 border border-white/10 text-white/40 px-2 py-0.5 rounded-full">
                            {subjectLabel[msg.subject] ?? msg.subject}
                          </span>
                        </div>
                        <p className="text-xs text-white/40 mt-0.5">{msg.phone}{msg.email ? ` · ${msg.email}` : ""}</p>
                        <p className="text-sm text-white/60 mt-1.5 line-clamp-2">{msg.message}</p>
                        <p className="text-[10px] text-white/25 mt-1.5">
                          {new Date(msg.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button onClick={() => { setSelectedMessage(msg); if (msg.status === "unread") handleMarkMessage(msg.id, "read"); }}
                          title="View" className="p-1.5 rounded-lg bg-white/5 hover:bg-gold hover:text-navy text-white/60 transition-all cursor-pointer">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleMarkMessage(msg.id, "replied")}
                          disabled={msg.status === "replied"}
                          title="Mark replied" className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-white/60 hover:text-blue-400 transition-all cursor-pointer disabled:opacity-30">
                          <CheckCheck className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteMessage(msg.id)} title="Delete"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-400 transition-all cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {!isLoadingMessages && filteredMessages.length > 0 && (
              <p className="text-xs text-white/30 mt-3 text-right">
                {filteredMessages.length} message{filteredMessages.length !== 1 ? "s" : ""}
                {unreadCount > 0 && ` · ${unreadCount} unread`}
              </p>
            )}
          </>
        )}
      </main>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div onClick={() => setSelectedBooking(null)} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="relative z-10 bg-navy border border-white/15 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
              <div>
                <h3 className="font-bold text-white">Booking Details</h3>
                <p className="text-xs text-white/40 mt-0.5 font-mono">{selectedBooking.id}</p>
              </div>
              <button onClick={() => setSelectedBooking(null)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-grow px-6 py-5 space-y-5">
              <div className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
                <div>
                  <p className="text-xs text-white/40">Estimated Price</p>
                  <p className="text-xl font-bold text-gold">₹{Math.round(parseFloat(selectedBooking.estimated_price || 0)).toLocaleString("en-IN")}</p>
                </div>
                <span className={`text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full border ${statusBadge(selectedBooking.status)}`}>
                  {selectedBooking.status}
                </span>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-semibold text-gold uppercase tracking-wider">Customer</p>
                <Row icon={<User className="w-4 h-4" />} label="Name" value={selectedBooking.name} />
                <Row icon={<Phone className="w-4 h-4" />} label="Phone" value={selectedBooking.phone}
                  extra={<a href={`tel:${selectedBooking.phone}`} className="text-[10px] bg-gold text-navy px-2 py-0.5 rounded font-bold">Call</a>} />
                <Row icon={<Mail className="w-4 h-4" />} label="Email" value={selectedBooking.email || "—"}
                  extra={selectedBooking.email ? <a href={`mailto:${selectedBooking.email}`} className="text-[10px] bg-white/10 text-white px-2 py-0.5 rounded font-bold">Email</a> : null} />
              </div>
              <div className="space-y-3">
                <p className="text-xs font-semibold text-gold uppercase tracking-wider">Trip</p>
                <Row icon={<MapPin className="w-4 h-4 text-emerald-400" />} label="Pickup" value={selectedBooking.pickup} />
                <Row icon={<MapPin className="w-4 h-4 text-rose-400" />} label="Drop" value={selectedBooking.drop} />
                <Row icon={<Calendar className="w-4 h-4" />} label="Date & Time" value={`${selectedBooking.date} at ${selectedBooking.time}`} />
                <Row icon={<Car className="w-4 h-4" />} label="Vehicle" value={getVehicleName(selectedBooking.vehicle)} />
              </div>
              {selectedBooking.notes && (
                <div className="bg-white/5 rounded-xl px-4 py-3">
                  <p className="text-xs text-gold font-semibold uppercase tracking-wider mb-1">Notes</p>
                  <p className="text-sm text-white/70 italic">"{selectedBooking.notes}"</p>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-white/10 bg-white/5 flex flex-col sm:flex-row items-center gap-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-white/50 shrink-0">Status:</span>
                <select value={selectedBooking.status} onChange={(e) => handleUpdateStatus(selectedBooking.id, e.target.value)}
                  disabled={isUpdatingStatus}
                  className="flex-1 bg-white/5 border border-white/10 text-sm px-3 py-2 rounded-xl outline-none focus:border-gold text-white cursor-pointer disabled:opacity-50">
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="flex gap-2 w-full sm:w-auto sm:ml-auto">
                <button onClick={() => handleDeleteBooking(selectedBooking.id)}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
                <button onClick={() => setSelectedBooking(null)}
                  className="flex-1 sm:flex-none bg-white/10 hover:bg-white/20 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Message Detail Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div onClick={() => setSelectedMessage(null)} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="relative z-10 bg-navy border border-white/15 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5">
              <div>
                <h3 className="font-bold text-white">Message Details</h3>
                <p className="text-xs text-white/40 mt-0.5">{subjectLabel[selectedMessage.subject] ?? selectedMessage.subject}</p>
              </div>
              <button onClick={() => setSelectedMessage(null)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-grow px-6 py-5 space-y-4">
              <div className="space-y-2">
                <Row icon={<User className="w-4 h-4" />} label="Name" value={selectedMessage.name} />
                <Row icon={<Phone className="w-4 h-4" />} label="Phone" value={selectedMessage.phone}
                  extra={<a href={`tel:${selectedMessage.phone}`} className="text-[10px] bg-gold text-navy px-2 py-0.5 rounded font-bold">Call</a>} />
                {selectedMessage.email && (
                  <Row icon={<Mail className="w-4 h-4" />} label="Email" value={selectedMessage.email}
                    extra={<a href={`mailto:${selectedMessage.email}`} className="text-[10px] bg-white/10 text-white px-2 py-0.5 rounded font-bold">Email</a>} />
                )}
              </div>
              <div className="bg-white/5 rounded-xl px-4 py-4">
                <p className="text-xs text-gold font-semibold uppercase tracking-wider mb-2">Message</p>
                <p className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>
              <p className="text-xs text-white/25">
                Received: {new Date(selectedMessage.created_at).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}
              </p>
            </div>
            <div className="px-6 py-4 border-t border-white/10 bg-white/5 flex gap-2">
              <button onClick={() => handleMarkMessage(selectedMessage.id, "replied")}
                disabled={selectedMessage.status === "replied"}
                className="flex-1 flex items-center justify-center gap-1.5 bg-blue-500/10 hover:bg-blue-500 text-blue-400 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed">
                <CheckCheck className="w-4 h-4" /> Mark Replied
              </button>
              <button onClick={() => handleDeleteMessage(selectedMessage.id)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
              <button onClick={() => setSelectedMessage(null)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirm Modal */}
      {confirmModal?.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 animate-fadeIn">
          <div onClick={() => setConfirmModal(null)} className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fadeIn" />
          <div className="relative z-10 bg-navy border border-white/15 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-2 font-serif">{confirmModal.title}</h3>
            <p className="text-sm text-white/70 mb-6 leading-relaxed">{confirmModal.message}</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

function Row({ icon, label, value, extra }: { icon: React.ReactNode; label: string; value: string; extra?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 bg-white/[0.03] rounded-lg px-3 py-2.5">
      <span className="text-white/30 shrink-0">{icon}</span>
      <span className="text-xs text-white/40 w-16 shrink-0">{label}</span>
      <span className="text-sm text-white/80 font-medium flex-1 truncate">{value}</span>
      {extra && <span className="shrink-0">{extra}</span>}
    </div>
  );
}