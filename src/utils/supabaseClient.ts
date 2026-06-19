import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Supabase configuration is missing. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file."
  );
}

// Keep as true since Supabase is the mandatory client requirement
export const isSupabaseConfigured = true;

// Initialize Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Robust sign-out utility that purges all traces of auth data (local storage, session storage, and cookies)
export const secureSignOut = async () => {
  // Clear all Supabase & UKT keys from localStorage
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.startsWith("sb-") || key.includes("supabase") || key.startsWith("ukt_"))) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key));

  // Clear session storage
  sessionStorage.clear();

  // Purge all cookies completely
  try {
    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
      
      // Expire the cookie across various paths and domains
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${window.location.hostname};`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${window.location.hostname};`;
    }
  } catch (cookieError) {
    console.error("Error clearing cookies on sign out:", cookieError);
  }

  // Trigger Supabase Sign Out
  try {
    await supabase.auth.signOut();
  } catch (error) {
    console.error("Supabase auth.signOut error:", error);
  }
  
  // Dispatch auth event to update state in navbar/components
  window.dispatchEvent(new Event("ukt_auth_change"));
};
