import Link from 'next/link';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  getSupabase,
} from '../../lib/supabase';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us | SupplierZon — Industrial Automation Marketplace',
  description:
    'Learn about SupplierZon, a B2B industrial automation marketplace connecting buyers with verified authorized sellers for VFDs, PLCs, HMIs, and industrial networking.',
};

async function fetchSettings() {
  try {
    const supabase = getSupabase();
    const { data } = await supabase
      .from('site_settings')
      .select('whatsapp_number, contact_email')
      .eq('id', 1)
      .maybeSingle();

    return {
      whatsapp_number: (data?.whatsapp_number || WHATSAPP_NUMBER || '').replace(/\D/g, ''),
      contact_email: data?.contact_email || CONTACT_EMAIL,
    };
  } catch {
    return {
      whatsapp_number: (WHATSAPP_NUMBER || '').replace(/\D/g, ''),
      contact_email: CONTACT_EMAIL,
    };
  }
}

export default async function AboutPage() {
  const settings = await fetchSettings();
  const waClean = settings.whatsapp_number;
  const contactEmail = settings.contact_email;

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="logo">
            Supplier<span>Zon</span>
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-btn">Products</Link>
            <Link href="/sellers" className="nav-btn">Find Sellers</Link>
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
          </div>
        </div>
      </header>

      <main className="container">
        <nav style={{ fontSize: 13, color: '#64748b', marginBottom: 14 }}>
          <Link href="/" style={{ color: '#2563eb' }}>Home</Link>
          {' / '}
          <strong style={{ color: '#0f172a' }}>About Us</strong>
        </nav>

        <section className="panel" style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 28, marginBottom: 10 }}>About SupplierZon</h1>
          <p style={{ color: '#334155', lineHeight: 1.7, marginBottom: 12 }}>
            <strong>SupplierZon</strong> is a B2B industrial automation marketplace built to
            simplify how businesses discover technical products and connect with verified authorized
            suppliers nearest to their location.
          </p>
          <p style={{ color: '#334155', lineHeight: 1.7 }}>
            Instead of searching across scattered catalogs or calling unverified dealers, buyers can
            browse exact model numbers, review key specifications, and request quotes directly via
            WhatsApp or email from listed suppliers.
          </p>
        </section>

        <section className="grid" style={{ marginBottom: 20 }}>
          <div className="card">
            <div className="card-body">
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>What We Cover</h2>
                <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
                  Industrial automation and networking products including VFDs, PLCs, HMIs, Servo
                  Drives, and Industrial Routers from leading brands such as{' '}
                  <strong>Delta</strong>, <strong>Schneider Electric</strong>, and{' '}
                  <strong>Teltonika</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>For Buyers</h2>
                <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
                  Search by category, brand, series, or model number. Filter authorized sellers by
                  city and state to connect with nearby suppliers for faster quotes and delivery.
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>For Sellers</h2>
                <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
                  Authorized dealers and distributors can list their company and brand portfolio to
                  receive direct B2B product enquiries from buyers in their region.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="panel" style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, marginBottom: 10 }}>How SupplierZon Works</h2>
          <div style={{ display: 'grid', gap: 10, color: '#334155', fontSize: 14, lineHeight: 1.6 }}>
            <div><strong>1. Find the Exact Model:</strong> Browse products by category, brand, or model number.</div>
            <div><strong>2. Check Technical Specs:</strong> Review power rating, voltage, phase, and category-specific details.</div>
            <div><strong>3. Connect with Nearby Sellers:</strong> Enter your city or state to view relevant authorized sellers.</div>
            <div><strong>4. Request a Quote:</strong> Send your requirement directly over WhatsApp or email.</div>
          </div>
        </section>

        <section className="panel" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>Ready to Get Started?</h2>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 16 }}>
            Explore our product catalog or register your company as a listed supplier.
          </p>
          <div className="hero-ctas" style={{ justifyContent: 'center' }}>
            <Link href="/" className="btn btn-primary btn-sm">Browse Products</Link>
            <Link href="/sellers" className="btn btn-outline btn-sm">Find Sellers</Link>
            <Link href="/become-supplier" className="btn btn-outline btn-sm">Become a Seller</Link>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <strong>SupplierZon</strong> — B2B Industrial Automation Marketplace
          </div>
          <div className="nav-links">
            <Link href="/about">About Us</Link>
            <Link href="/sellers">Find Sellers</Link>
            <Link href="/become-supplier">Become a Seller</Link>
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            {waClean && (
              <a href={`https://wa.me/${waClean}`} target="_blank" rel="noreferrer">
                WhatsApp: +{waClean}
              </a>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
