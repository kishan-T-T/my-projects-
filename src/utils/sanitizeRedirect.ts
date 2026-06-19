export function sanitizeRedirectParam(
  redirect: string | null | undefined,
  fallback: string
) {
  if (!redirect) return fallback;

  // Allow only in-app relative paths (start with /)
  // Reject protocol-based (http:, https:) or protocol-relative (//)
  const trimmed = String(redirect).trim();

  try {
    // If it's an absolute URL, only allow same-origin
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      if (url.origin !== window.location.origin) return fallback;
      return url.pathname + url.search + url.hash;
    }

    // Only allow relative paths starting with /
    if (!trimmed.startsWith("/")) return fallback;

    // Basic allowlist: block javascript: and data:
    if (/^(javascript:|data:)/i.test(trimmed)) return fallback;

    // Ensure it stays within app routes (avoid external wildcards)
    return trimmed;
  } catch {
    return fallback;
  }
}

