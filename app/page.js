'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('All');
  const [powerFilter, setPowerFilter] = useState('All');
  const [phaseFilter, setPhaseFilter] = useState('All');

  // Enquiry modal
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', city: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  function getSupabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error('Supabase keys missing in Vercel Environment Variables.');
    }
    return createClient(url, key);
  }

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      setLoadError('');
      try {
        const supabase = getSupabase();
        const { data, error } = await supabase
          .from('products')
          .select('*, brands(name), categories(name)')
          .order('id', { ascending: true });

        if (error) {
          setLoadError(`Database error: ${error.message}`);
        } else {
          setProducts(data || []);
        }
      } catch (err) {
        setLoadError(err.message || 'Could not connect to database.');
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brands?.name).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [products]);

  const powers = useMemo(() => {
    const set = new Set(products.map((p) => p.power_kw).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [products]);

  const phases = useMemo(() => {
    const set = new Set(products.map((p) => p.phase).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        (p.model_no || '').toLowerCase().includes(q) ||
        (p.series || '').toLowerCase().includes(q) ||
        (p.brands?.name || '').toLowerCase().includes(q) ||
        (p.power_kw || '').toLowerCase().includes(q);
      const matchBrand = brandFilter === 'All' || p.brands?.name === brandFilter;
      const matchPower = powerFilter === 'All' || p.power_kw === powerFilter;
      const matchPhase = phaseFilter === 'All' || p.phase === phaseFilter;
      return matchSearch && matchBrand && matchPower && matchPhase;
    });
  }, [products, search, brandFilter, powerFilter, phaseFilter]);

  function resetFilters() {
    setSearch('');
    setBrandFilter('All');
    setPowerFilter('All');
    setPhaseFilter('All');
  }

  async function submitEnquiry(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const supabase = getSupabase();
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
        setStatus({ type: 'err', text: `Error: ${error.message}` });
      } else {
        setStatus({
          type: 'ok',
          text: 'Enquiry saved! Our verified authorized supplier will contact you on WhatsApp shortly.',
        });
        setForm({ name: '', phone: '', city: '', message: '' });
      }
    } catch (err) {
      setStatus({ type: 'err', text: err.message || 'Submission failed.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            Supplier<span>Zon</span>
          </div>
          <div className="header-tag">B2B Industrial Marketplace</div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <h1>Variable Frequency Drives (VFD)</h1>
          <p>
            Compare technical specifications and send direct quote enquiries to verified authorized dealers across India.
          </p>
        </section>

        <section className="filters">
          <input
            type="text"
            placeholder="Search by model, series, brand, or kW..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)}>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === 'All' ? 'All Brands' : b}
              </option>
            ))}
          </select>
          <select value={powerFilter} onChange={(e) => setPowerFilter(e.target.value)}>
            {powers.map((pw) => (
              <option key={pw} value={pw}>
                {pw === 'All' ? 'All Power (kW)' : pw}
              </option>
            ))}
          </select>
          <select value={phaseFilter} onChange={(e) => setPhaseFilter(e.target.value)}>
            {phases.map((ph) => (
              <option key={ph} value={ph}>
                {ph === 'All' ? 'All Phases' : ph}
              </option>
            ))}
          </select>
        </section>

        {!loading && !loadError && (
          <div className="meta-bar">
            <span>
              Showing <strong>{filteredProducts.length}</strong> of {products.length} products
            </span>
            {(search || brandFilter !== 'All' || powerFilter !== 'All' || phaseFilter !== 'All') && (
              <button className="reset-link" onClick={resetFilters}>
                Clear filters
              </button>
            )}
          </div>
        )}

        {loadError && <div className="error-box">{loadError}</div>}

        {loading ? (
          <div className="info-box">Loading products from SupplierZon catalog...</div>
        ) : !loadError && filteredProducts.length === 0 ? (
          <div className="info-box">
            {products.length === 0
              ? 'No products found in the database. Check Supabase products table and RLS read policy.'
              : 'No products match your search or filters.'}
          </div>
        ) : (
          <div className="grid">
            {filteredProducts.map((p) => (
              <div key={p.id} className="card">
                <div>
                  <div className="card-top">
                    <span className="badge">{p.brands?.name || 'Brand'}</span>
                    <span className="verified">Verified Dealers</span>
                  </div>
                  <h3>{p.model_no}</h3>
                  <div className="specs">
                    <div className="spec-row">
                      <span className="spec-label">Category</span>
                      <span className="spec-val">{p.categories?.name || 'VFD'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Series</span>
                      <span className="spec-val">{p.series || '—'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Power</span>
                      <span className="spec-val">{p.power_kw || '—'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Voltage</span>
                      <span className="spec-val">{p.voltage || '—'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Phase</span>
                      <span className="spec-val">{p.phase || '—'}</span>
                    </div>
                  </div>
                </div>
                <button
                  className="btn"
                  onClick={() => {
                    setSelected(p);
                    setStatus({ type: '', text: '' });
                  }}
                >
                  Get Quote / Enquiry
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Enquiry: {selected.model_no}</h3>
            <div className="modal-sub">
              {selected.brands?.name || ''} {selected.power_kw ? `• ${selected.power_kw}` : ''} {selected.phase ? `• ${selected.phase}` : ''}
            </div>
            <form onSubmit={submitEnquiry}>
              <label>Your Name *</label>
              <input
                required
                placeholder="e.g. Rajesh Sharma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <label>WhatsApp / Mobile Number *</label>
              <input
                required
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <label>City *</label>
              <input
                required
                placeholder="e.g. Noida, Pune, Ahmedabad"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <label>Quantity / Requirement</label>
              <textarea
                rows={3}
                placeholder="Mention quantity, delivery location, or notes..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <div className="modal-actions">
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
                <button type="button" className="btn btn-cancel" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
              {status.text && (
                <div className={status.type === 'ok' ? 'status-ok' : 'status-err'}>
                  {status.text}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
