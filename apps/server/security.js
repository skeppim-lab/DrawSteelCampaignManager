/** HTTP security policy. Every response goes through securityHeaders(). */

/** 'self' everywhere: the browser itself refuses any request that would leave this computer. */
const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  // Vue bindings and html2canvas need inline styles; inline scripts stay forbidden.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
].join('; ')

export function securityHeaders(contentType) {
  const headers = {
    'Cache-Control': 'no-cache',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
  }
  // The browser's built-in PDF viewer does not render under a restrictive CSP.
  if (contentType !== 'application/pdf') headers['Content-Security-Policy'] = CONTENT_SECURITY_POLICY
  return headers
}

/** Accept loopback names only. This is what stops DNS-rebinding attacks from other websites. */
export function isLoopbackHost(hostHeader, port) {
  return hostHeader === `127.0.0.1:${port}` || hostHeader === `localhost:${port}`
}
