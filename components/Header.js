import Link from 'next/link';

export default function Header({ whatsappNumber = '' }) {
  const waClean = (whatsappNumber || '').replace(/\D/g, '');

  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* public/logo.png upload karne ke baad yeh image automatically dikhegi */}
          <img
            src="/logo.png"
            alt="SupplierZon"
            style={{ height: 34, width: 'auto', objectFit: 'contain' }}
          />
          <span>
            Supplier<span>Zon</span>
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
