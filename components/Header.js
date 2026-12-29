import Link from 'next/link';

export default function Header({ whatsappNumber = '' }) {
  const waClean = (whatsappNumber || '').replace(/\D/g, '');

  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 48,
              height: 48,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <img
              src="/logo.png"
              alt="SupplierZon"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transform: 'scale(2.2)',
              }}
            />
          </div>
          <span style={{ color: '#0f172a' }}>
            Supplier<span style={{ color: '#2563eb' }}>Zon</span>
          </span>
        </Link>

        <nav className="nav-links">
          <Link href="/" className="nav-btn">Products</Link>
          <Link href="/sellers" className="nav-btn">Find Sellers</Link>
          <Link href="/about" className="nav-btn">About</Link>
          <Link href="/contact" className="nav-btn">Contact</Link>
          <Link href="/become-supplier" className="nav-btn">Become a Seller</Link>
          {waClean && (
            <a
              href={`https://wa.me/${waClean}`}
              target="_blank"
              rel="noreferrer"
              className="nav-btn nav-btn-wa"
            >
              WhatsApp Quote
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
