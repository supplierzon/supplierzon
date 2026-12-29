'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  getSupabase,
} from '../../lib/supabase';

export default function ContactPage() {
  const [settings, setSettings] = useState({
    whatsapp_number: WHATSAPP_NUMBER,
    contact_email: CONTACT_EMAIL,
  });

  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    async function loadSettings() {
      try {
        const supabase = getSupabase();
        const { data } = await supabase
          .from('site_settings')
          .select('whatsapp_number, contact_email')
          .eq('id', 1)
          .maybeSingle();

        if (data) {
          setSettings({
            whatsapp_number: data.whatsapp_number || WHATSAPP_NUMBER,
            contact_email: data.contact_email || CONTACT_EMAIL,
          });
        }
      } catch {
        // Fallback to default constants from lib/supabase
      }
    }
    loadSettings();
  }, []);

  const waClean = (settings.whatsapp_number || '').replace(/\D/g, '');
  const contactEmail = settings.contact_email || CONTACT_EMAIL;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });

    try {
      const supabase = getSupabase();
      const { error } = await supabase.from('enquiries').insert([
        {
          product_id: null,
          buyer_name: form.name.trim(),
          buyer_phone: form.phone.trim(),
          buyer_city: form.city.trim(),
          message: `[General Contact]\n${form.message.trim()}`,
        },
      ]);

      if (error) {
        setStatus({ type: 'err', text: `Error: ${error.message}` });
      } else {
        setStatus({
          type: 'ok',
          text: 'Message sent! Our team will get back to you shortly.',
        });
        setForm({ name: '', phone: '', city: '', message: '' });
      }
    } catch (err) {
      setStatus({ type: 'err', text: err.message || 'Submission failed.' });
    } finally {
      setSubmitting(false);
    }
  }

  const waText = encodeURIComponent(
    `Hi SupplierZon,\nName: ${form.name || '—'}\nCity: ${form.city || '—'}\nMessage: ${form.message || 'I have a general enquiry.'}`
  );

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
          <strong style={{ color: '#0f172a' }}>Contact Us</strong>
        </nav>

        <div className="form-grid" style={{ alignItems: 'start' }}>
          {/* Contact Info */}
          <section className="panel">
            <h1 style={{ fontSize: 28, marginBottom: 10 }}>Contact Us</h1>
            <p style={{ color: '#334155', lineHeight: 1.7, marginBottom: 18 }}>
              Have a question about a product, bulk requirement, or seller listing? Reach out to
              our team via WhatsApp, email, or the enquiry form.
            </p>

            <div className="specs">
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

            <div className="btn-row" style={{ marginTop: 18, flexWrap: 'wrap' }}>
              {waClean && (
                <a
                  href={`https://wa.me/${waClean}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn"
                >
                  Chat on WhatsApp
                </a>
              )}
              <a href={`mailto:${contactEmail}`} className="btn btn-outline">
                Send Email
              </a>
            </div>
          </section>

          {/* General Enquiry Form */}
          <section className="panel">
            <h2 style={{ fontSize: 20, marginBottom: 12 }}>Send a Message</h2>
            <form onSubmit={handleSubmit}>
              <label className="form-label">Your Name *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. Rajesh Sharma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <label className="form-label">Phone / WhatsApp Number *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />

              <label className="form-label">City *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. Greater Noida, Pune"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />

              <label className="form-label">Message / Requirement *</label>
              <textarea
                required
                rows={4}
                className="form-textarea"
                placeholder="Tell us what you need help with..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />

              <div className="btn-row" style={{ marginTop: 14, flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Submit Message'}
                </button>
                {waClean && (
                  <a
                    href={`https://wa.me/${waClean}?text=${waText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline"
                  >
                    Send on WhatsApp
                  </a>
                )}
              </div>

              {status.text && (
                <div
                  className={status.type === 'ok' ? 'status-ok' : 'status-err'}
                  style={{ marginTop: 12 }}
                >
                  {status.text}
                </div>
              )}
            </form>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <strong>SupplierZon</strong> — B2B Industrial Automation Marketplace
          </div>
          <div className="nav-links">
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact</Link>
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
