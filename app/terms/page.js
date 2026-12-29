import Link from 'next/link';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  getSupabase,
} from '../../lib/supabase';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Terms & Conditions | SupplierZon',
  description:
    'Read the Terms and Conditions for using SupplierZon to browse industrial automation products, submit enquiries, and list your business as a seller.',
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

export default async function TermsPage() {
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
          <strong style={{ color: '#0f172a' }}>Terms & Conditions</strong>
        </nav>

        <article className="panel" style={{ lineHeight: 1.75, color: '#334155' }}>
          <h1 style={{ fontSize: 28, color: '#0f172a', marginBottom: 6 }}>
            Terms & Conditions
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
            Last updated: December 2026
          </p>

          <p style={{ marginBottom: 18 }}>
            By accessing or using <strong>SupplierZon</strong>, you agree to the following Terms
            and Conditions. If you do not agree with any part of these terms, please do not use this
            website.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            1. Role of SupplierZon
          </h2>
          <p style={{ marginBottom: 14 }}>
            SupplierZon is a B2B product discovery and enquiry-forwarding platform for industrial
            automation products. Our service is <strong>completely free for buyers</strong>. When a
            buyer submits an enquiry for a listed product, we receive the request and assign or
            forward it to a relevant nearby seller.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            2. No Role in Pricing or Direct Transactions
          </h2>
          <ul style={{ paddingLeft: 20, marginBottom: 14 }}>
            <li>
              SupplierZon has no involvement in final pricing, discounts, taxes, invoicing, payment
              collection, shipping, or after-sales warranty.
            </li>
            <li>
              All negotiations, purchase orders, deliveries, and disputes are handled directly
              between the buyer and the seller.
            </li>
            <li>
              Any price range displayed on product pages is indicative only and may change based on
              stock, quantity, and seller terms.
            </li>
          </ul>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            3. Product Information & Accuracy
          </h2>
          <p style={{ marginBottom: 14 }}>
            We aim to keep model numbers, images, and technical specifications accurate. However,
            manufacturers may update designs or specifications without notice. Buyers should confirm
            exact technical details, compatibility, and availability with the seller before placing
            an order.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            4. Seller Listings & Conduct
          </h2>
          <ul style={{ paddingLeft: 20, marginBottom: 14 }}>
            <li>
              Sellers applying through the <strong>Become a Seller</strong> form must provide
              accurate company, GST, location, and brand information.
            </li>
            <li>
              Approval, modification, or removal of any seller listing is at SupplierZon's
              discretion.
            </li>
            <li>
              Sellers are expected to handle buyer enquiries professionally and use buyer contact
              details only for responding to the requested quote.
            </li>
          </ul>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            5. Buyer Responsibilities
          </h2>
          <p style={{ marginBottom: 14 }}>
            Buyers agree to provide valid contact details when submitting enquiries and to perform
            their own due diligence before making payments or entering agreements with any listed
            seller.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            6. Limitation of Liability
          </h2>
          <p style={{ marginBottom: 14 }}>
            SupplierZon is not liable for any financial loss, product defect, delayed delivery,
            pricing disagreement, or indirect damage arising from transactions or communication
            between buyers and sellers.
          </p>

          <h2 style={{ fontSize: 19, color: '#0f172a', marginTop: 22, marginBottom: 8 }}>
            7. Updates & Contact Information
          </h2>
          <p style={{ marginBottom: 10 }}>
            We may revise these Terms & Conditions at any time by updating this page. For any
            questions, contact us using the details below.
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
            <Link href="/terms">Terms & Conditions</Link>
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
