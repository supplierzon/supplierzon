import Link from 'next/link';

export default function Header({ whatsappNumber = '' }) {
  const waClean = (whatsappNumber || '').replace(/\D/g, '');

  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="logo">
          Supplier<span>Zon</span>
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
