import Link from 'next/link';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  getSupabase,
} from '../../lib/supabase';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Privacy Policy | SupplierZon',
  description:
    'Read how SupplierZon collects, uses, and shares buyer and seller information for industrial automation product enquiries.',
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

export default async function PrivacyPolicyPage() {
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
            <Link href="/about" className="nav-btn">About</Link>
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
          <strong style={{ color: '#0f172a' }}>Privacy Policy</strong>
        </nav>

        <article className="panel" style={{ lineHeight: 1.75, color: '#334155' }}>
          <h1 style={{ fontSize: 28, color: '#0f172a', marginBottom: 6 }}>Privacy Policy</h1>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
            Last updated: December 2026
          </p>

          <p style={{ marginBottom: 18 }}>
            Welcome to <strong>SupplierZon</strong>. This Privacy Policy explains how we collect,
            use, and share information when you browse our industrial automation catalog, submit a
            product enquiry, or register your company as a listed seller.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            1. Information We Collect
          </h2>
          <ul style={{ paddingLeft: 20, marginBottom: 14 }}>
            <li>
              <strong>From Buyers (Enquiry & Contact Forms):</strong> Name, phone/WhatsApp
              number, city, selected product details, and requirement message.
            </li>
            <li>
              <strong>From Sellers (Become a Seller Form):</strong> Company name, GST number,
              business address, city, state, pincode, phone/WhatsApp number, email address, company
              logo, and the brands you deal in.
            </li>
          </ul>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            2. How We Use Your Information
          </h2>
          <ul style={{ paddingLeft: 20, marginBottom: 14 }}>
            <li>To receive, review, and respond to your product quotes and general enquiries.</li>
            <li>To connect buyers with relevant nearby sellers based on product, brand, and city.</li>
            <li>To verify, manage, and display approved seller listings on SupplierZon.</li>
          </ul>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            3. Enquiry Workflow & Data Sharing
          </h2>
          <p style={{ marginBottom: 10 }}>
            Our enquiry service is <strong>completely free for buyers</strong>. When a buyer submits
            an enquiry for a product listed on SupplierZon:
          </p>
          <ul style={{ paddingLeft: 20, marginBottom: 14 }}>
            <li>The enquiry is received by our team through the website.</li>
            <li>
              We assign and forward your enquiry details (name, phone/WhatsApp, city, and
              requirement) to the relevant nearby seller for that product/brand so they can contact
              you directly.
            </li>
            <li>
              <strong>No Role in Pricing or Transactions:</strong> SupplierZon only connects buyers
              and sellers. Final pricing, quotations, billing, delivery, and warranty terms are
              discussed and handled directly between the buyer and the seller.
            </li>
            <li>
              We do not sell your personal information to unrelated third parties. Approved seller
              business details (such as company name, location, brands, and contact details) are
              publicly displayed so buyers can reach them.
            </li>
          </ul>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            4. Third-Party Services & External Links
          </h2>
          <p style={{ marginBottom: 14 }}>
            Our website uses <strong>Supabase</strong> to store database records and uploaded
            images, and <strong>Vercel</strong> for hosting. Clicking any{' '}
            <strong>WhatsApp</strong> link (<code>wa.me</code>) redirects you to WhatsApp, where
            WhatsApp's own privacy policy applies.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            5. Cookies & Technical Storage
          </h2>
          <p style={{ marginBottom: 14 }}>
            SupplierZon may use basic browser storage and cookies strictly required for site
            functionality and secure admin login sessions.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            6. Data Security
          </h2>
          <p style={{ marginBottom: 14 }}>
            We use standard authentication and access controls to help protect stored data. However,
            no method of online transmission or electronic storage can be guaranteed to be completely
            secure.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            7. Updating or Deleting Your Data
          </h2>
          <p style={{ marginBottom: 14 }}>
            Buyers and sellers may request to update, correct, or remove their submitted contact or
            company details at any time by contacting us through the email or WhatsApp details
            listed below.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            8. Policy Updates & Contact Us
          </h2>
          <p style={{ marginBottom: 10 }}>
            We may update this Privacy Policy from time to time. Changes will be posted on this page
            with an updated revision date.
          </p>
          <div className="specs" style={{ maxWidth: 460, marginTop: 12 }}>
            <div className="spec-row">
              <span className="spec-label">Email</span>
              <span className="spec-val">
                <a href={`mailto:${contactEmail}`} style={{ color: '#2563eb' }}>
                  {contactEmail}
                </a>
              </span>
            </div>
            {waClean && (
              <div className="spec-row">
                <span className="spec-label">WhatsApp</span>
                <span className="spec-val">
                  <a
                    href={`https://wa.me/${waClean}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#2563eb' }}
                  >
                    +{waClean}
                  </a>
                </span>
              </div>
            )}
          </div>
        </article>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <strong>SupplierZon</strong> — B2B Industrial Automation Marketplace
          </div>
          <div className="nav-links">
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy-policy">Privacy Policy</Link>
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
