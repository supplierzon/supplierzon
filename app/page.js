'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Home() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', city: '', message: '' });
  const [status, setStatus] = useState('');

  useEffect(() => {
    async function loadProducts() {
      const { data } = await supabase
        .from('products')
        .select('*, brands(name), categories(name)');
      if (data) setProducts(data);
    }
    loadProducts();
  }, []);

  async function submitEnquiry(e) {
    e.preventDefault();
    setStatus('Saving...');
    const { error } = await supabase.from('enquiries').insert([
      {
        product_id: selected.id,
        buyer_name: form.name,
        buyer_phone: form.phone,
        buyer_city: form.city,
        message: form.message,
      },
    ]);
    if (error) {
      setStatus('Error saving enquiry. Please try again.');
      return;
    }
    setStatus('Enquiry submitted! Our verified supplier will contact you soon.');
    setForm({ name: '', phone: '', city: '', message: '' });
  }

  return (
    <>
      <header className="header">
        <h1>SupplierZon</h1>
        <span>B2B Industrial Marketplace</span>
      </header>

      <main className="container">
        <section className="hero">
          <h2>Variable Frequency Drives (VFD)</h2>
          <p>Compare specs and send direct quote enquiries to verified authorized dealers across India.</p>
        </section>

        <div className="grid">
          {products.map((p) => (
            <div key={p.id} className="card">
              <div>
                <span className="badge">{p.brands?.name || 'Brand'}</span>
                <h3>{p.model_no}</h3>
                <div className="specs">
                  <div><strong>Series:</strong> {p.series || '-'}</div>
                  <div><strong>Power:</strong> {p.power_kw || '-'}</div>
                  <div><strong>Voltage:</strong> {p.voltage || '-'}</div>
                  <div><strong>Phase:</strong> {p.phase || '-'}</div>
                </div>
              </div>
              <button className="btn" onClick={() => { setSelected(p); setStatus(''); }}>
                Get Quote / Enquiry
              </button>
            </div>
          ))}
        </div>
      </main>

      {selected && (
        <div className="modal-bg">
          <div className="modal">
            <h3>Enquiry: {selected.model_no}</h3>
            <form onSubmit={submitEnquiry}>
              <input
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                required
                placeholder="WhatsApp / Mobile Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <input
                required
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <textarea
                rows={3}
                placeholder="Quantity or requirement details"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <div className="modal-actions">
                <button type="submit" className="btn">Submit Enquiry</button>
                <button type="button" className="btn btn-cancel" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
              {status && <p style={{ marginTop: 10, fontSize: 13 }}>{status}</p>}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
