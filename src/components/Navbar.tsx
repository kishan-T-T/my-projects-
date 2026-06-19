import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, Shield } from "lucide-react";
import { supabase, secureSignOut } from "../utils/supabaseClient";

export default function Navbar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const checkUserAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user); // ✅ Set user IMMEDIATELY, don't wait for profile

        // Check admin in background — don't block on it
        supabase
          .from("profiles")
          .select("is_admin")
          .eq("id", session.user.id)
          .single()
          .then(({ data: profile }) => {
            setIsAdmin(profile?.is_admin === true);
          })
          .catch(() => setIsAdmin(false));
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    } catch (error) {
      console.error("Error checking auth status:", error);
      setUser(null);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);

    // Initial check
    (async () => {
      try {
        setIsAuthLoading(true);
        await checkUserAuth();
      } finally {
        setIsAuthLoading(false);
      }
    })();

    // Listen for custom auth events
    window.addEventListener("ukt_auth_change", checkUserAuth);

    // Supabase native listener
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user); // ✅ Set user IMMEDIATELY

        // Admin check in background — non-blocking
        supabase
          .from("profiles")
          .select("is_admin")
          .eq("id", session.user.id)
          .single()
          .then(({ data: profile }) => {
            setIsAdmin(profile?.is_admin === true);
          })
          .catch(() => setIsAdmin(false));
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("ukt_auth_change", checkUserAuth);
      data.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    setUser(null);
    setIsAdmin(false);
    try {
      await secureSignOut();
    } catch (error) {
      console.error("Error during secure sign out:", error);
    } finally {
      navigate("/");
    }
  };

  const links = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    ...(user ? [{ name: "My Bookings", path: "/my-bookings" }, { name: "Profile", path: "/profile" }] : []),
    { name: "Tours", path: "/tours" },
    { name: "Contact", path: "/contact" },
  ];

  const displayLinks = isAdmin
    ? [...links.slice(0, 3), { name: "Admin Dashboard", path: "/admin" }, ...links.slice(3)]
    : links;

  const safeUser = isAuthLoading ? null : user;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-navy/95 backdrop-blur-md shadow-lg py-2" : "bg-transparent py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 cursor-pointer">
          <img src="/logo.jpeg" alt="UK Travels" className="h-10 w-auto rounded-lg shadow-md object-contain" />
          <span className="text-xl font-bold tracking-tight text-white">
            UK<span className="text-gold">Travels</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {displayLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="text-sm font-medium text-white/90 hover:text-gold transition-colors flex items-center gap-1"
            >
              {link.name === "Admin Dashboard" && <Shield className="w-3.5 h-3.5 text-gold" />}
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {safeUser ? (
            <div className="flex items-center gap-4">
              <span className="text-xs text-white/60 max-w-[120px] truncate" title={safeUser.email}>
                {safeUser.email}
              </span>
              <button
                onClick={handleSignOut}
                className="text-sm font-medium text-white/90 hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <Link to="/auth" className="text-sm font-medium text-white/90 hover:text-gold transition-colors">
              Sign In
            </Link>
          )}

          <Link
            to={safeUser ? "/profile" : "/auth"}
            className="bg-gold text-navy text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-gold-light transition-all duration-300 hover:-translate-y-0.5"
          >
            {safeUser ? "Profile" : "Book Now"}
          </Link>
        </div>

        <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <div className={`md:hidden transition-all duration-300 overflow-hidden ${isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="bg-navy/95 backdrop-blur-md px-6 py-4 flex flex-col gap-4 shadow-xl">
          {displayLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className="text-white font-medium text-left hover:text-gold transition-colors flex items-center gap-1.5"
            >
              {link.name === "Admin Dashboard" && <Shield className="w-4 h-4 text-gold" />}
              {link.name}
            </Link>
          ))}

          {safeUser ? (
            <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
              <span className="text-xs text-white/50 truncate">Logged in as: {safeUser.email}</span>
              <button
                onClick={() => { setIsOpen(false); handleSignOut(); }}
                className="text-white font-medium text-left hover:text-red-400 transition-colors flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <Link to="/auth" onClick={() => setIsOpen(false)} className="text-white font-medium text-left hover:text-gold transition-colors">
              Sign In
            </Link>
          )}

          <Link
            to={safeUser ? "/profile" : "/auth"}
            onClick={() => setIsOpen(false)}
            className="bg-gold text-navy text-sm font-semibold px-5 py-2.5 rounded-full text-center"
          >
            {safeUser ? "Profile" : "Book Now"}
          </Link>
        </div>
      </div>
    </nav>
  );
}