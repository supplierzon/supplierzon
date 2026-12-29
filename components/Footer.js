import Link from 'next/link';

export default function Footer({ whatsappNumber = '', contactEmail = '' }) {
  const waClean = (whatsappNumber || '').replace(/\D/g, '');

  return (
    <footer className="footer">
      <div className="footer-inner" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
        <div>
          <strong style={{ fontSize: 16 }}>
            Supplier<span style={{ color: '#2563eb' }}>Zon</span>
          </strong>
          <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
            B2B Industrial Automation Marketplace
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
            © {new Date().getFullYear()} SupplierZon. All rights reserved.
          </div>
        </div>

        <div className="nav-links" style={{ flexWrap: 'wrap' }}>
          <Link href="/">Products</Link>
          <Link href="/sellers">Find Sellers</Link>
          <Link href="/become-supplier">Become a Seller</Link>
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact Us</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms & Conditions</Link>
        </div>

        <div className="nav-links" style={{ flexWrap: 'wrap' }}>
          {contactEmail && (
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          )}
          {waClean && (
            <a href={`https://wa.me/${waClean}`} target="_blank" rel="noreferrer">
              WhatsApp: +{waClean}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
