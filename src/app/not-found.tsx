// Fallback for requests that never reach a locale (rare with the proxy in place).
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body style={{ background: '#0a0a0b', color: '#ededE8', fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0 }}>
        <main style={{ textAlign: 'center' }}>
          <p style={{ fontFamily: 'monospace', color: '#c6f36b', fontSize: 12, letterSpacing: '0.05em' }}>ERROR 404</p>
          <h1 style={{ fontFamily: 'Georgia, serif', fontWeight: 400, fontSize: 48, margin: '16px 0' }}>This page doesn&apos;t exist.</h1>
          <a href="/" style={{ color: '#ededE8' }}>Back to home</a>
        </main>
      </body>
    </html>
  );
}
