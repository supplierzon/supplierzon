import Link from 'next/link';

export default function Header({ whatsappNumber = '' }) {
  const waClean = (whatsappNumber || '').replace(/\D/g, '');

  return (
    <header className="header">
      <div className="header-inner">
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            width: 100,
            height: 60,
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
              objectPosition: 'left center',
              display: 'block',
            }}
          />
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
