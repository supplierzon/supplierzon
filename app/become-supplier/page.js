'use client';

import { useEffect, useState } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  getSupabase,
} from '../../lib/supabase';

const emptyForm = {
  company_name: '',
  logo_url: '',
  gst_no: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  email: '',
};

export default function BecomeSupplier() {
  const [brands, setBrands] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [settings, setSettings] = useState({
    whatsapp_number: WHATSAPP_NUMBER,
    contact_email: CONTACT_EMAIL,
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    async function load() {
      try {
        const supabase = getSupabase();
        const [bRes, setRes] = await Promise.all([
          supabase.from('brands').select('id, name, logo_url').order('name'),
          supabase
            .from('site_settings')
            .select('whatsapp_number, contact_email')
            .eq('id', 1)
            .maybeSingle(),
        ]);
        if (!bRes.error) setBrands(bRes.data || []);
        if (setRes.data) {
          setSettings({
            whatsapp_number: setRes.data.whatsapp_number || WHATSAPP_NUMBER,
            contact_email: setRes.data.contact_email || CONTACT_EMAIL,
          });
        }
      } catch {
        // Fallback to default constants from lib/supabase
      }
    }
    load();
  }, []);

  const waClean = (settings.whatsapp_number || '').replace(/\D/g, '');

  function toggleBrand(id) {
    setSelectedBrands((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (selectedBrands.length === 0) {
      setMsg({ type: 'err', text: 'Please select at least one brand you deal in.' });
      return;
    }

    setSubmitting(true);
    setMsg({ type: '', text: '' });
    try {
      const supabase = getSupabase();
      const { error } = await supabase.rpc('register_seller', {
        p_company_name: form.company_name.trim(),
        p_logo_url: form.logo_url.trim(),
        p_gst_no: form.gst_no.trim(),
        p_address: form.address.trim(),
        p_city: form.city.trim(),
        p_state: form.state.trim(),
        p_pincode: form.pincode.trim(),
        p_phone: form.phone.trim(),
        p_email: form.email.trim(),
        p_brand_ids: selectedBrands,
      });

      if (error) {
        setMsg({ type: 'err', text: error.message });
      } else {
        setMsg({
          type: 'ok',
          text: 'Application submitted! Our team will verify and approve your listing shortly.',
        });
        setForm(emptyForm);
        setSelectedBrands([]);
      }
    } catch (err) {
      setMsg({ type: 'err', text: err.message || 'Submission failed.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header whatsappNumber={waClean} />

      <main className="container" style={{ maxWidth: 720 }}>
        <div className="panel">
          <h1 style={{ fontSize: 24, marginBottom: 6 }}>List Your Company as a Seller</h1>
          <p style={{ fontSize: 14, color: '#64748b', marginBottom: 18 }}>
            Share your basic company details and brands you supply. After admin approval, buyers near your location will see your listing first.
          </p>

          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="form-label">Company Name *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. United Control Engineers"
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">GST Number</label>
              <input
                className="form-input"
                placeholder="e.g. 09ABCDE1234F1Z5"
                value={form.gst_no}
                onChange={(e) => setForm({ ...form, gst_no: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Phone / WhatsApp Number *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="sales@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-full">
              <label className="form-label">Full Address</label>
              <input
                className="form-input"
                placeholder="Plot / Street / Area"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">City *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. Greater Noida"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">State *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. Uttar Pradesh"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Pincode</label>
              <input
                className="form-input"
                placeholder="e.g. 201306"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Company Logo URL (optional)</label>
              <input
                className="form-input"
                placeholder="https://..."
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              />
            </div>

            <div className="form-full">
              <label className="form-label">Select Brands You Deal In *</label>
              <div className="pills" style={{ marginTop: 6 }}>
                {brands.map((b) => {
                  const active = selectedBrands.includes(b.id);
                  return (
                    <button
                      type="button"
                      key={b.id}
                      className={`pill ${active ? 'active' : ''}`}
                      onClick={() => toggleBrand(b.id)}
                    >
                      {active ? '✓ ' : ''}
                      {b.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-full">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Seller Application'}
              </button>
            </div>
          </form>

          {msg.text && (
            <div className={msg.type === 'ok' ? 'status-ok' : 'status-err'}>{msg.text}</div>
          )}
        </div>
      </main>

      <Footer whatsappNumber={waClean} contactEmail={settings.contact_email} />
    </>
  );
}
