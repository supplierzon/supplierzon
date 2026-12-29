'use client';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  formatPriceRange,
  getSupabase,
} from '../lib/supabase';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [brandRecords, setBrandRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Dynamic Site Settings (from Admin Panel)
  const [settings, setSettings] = useState({
    whatsapp_number: WHATSAPP_NUMBER,
    contact_email: CONTACT_EMAIL,
    hero_title: 'Industrial Automation Marketplace',
    hero_subtitle:
      'Select a product category, pick your brand, and connect with verified authorized sellers nearest to your location.',
  });

  // Filters
  const [search, setSearch] = useState('');
  const [subFilter, setSubFilter] = useState('All');
  const [brandFilter, setBrandFilter] = useState('All');
  const [seriesFilter, setSeriesFilter] = useState('All');

  // Enquiry modal
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', city: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setLoadError('');
      try {
        const supabase = getSupabase();
        const [prodRes, subRes, brandRes, setRes] = await Promise.all([
          supabase
            .from('products')
            .select('*, brands(name), categories(name), subcategories(name), series_ref:series(name)')
            .eq('status', 'live')
            .order('id', { ascending: false }),
          supabase.from('subcategories').select('*').order('name', { ascending: true }),
          supabase.from('brands').select('*').order('name', { ascending: true }),
          supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        ]);

        if (prodRes.error) {
          setLoadError(`Database error: ${prodRes.error.message}`);
        } else {
          setProducts(prodRes.data || []);
        }
        if (!subRes.error) setSubcategories(subRes.data || []);
        if (!brandRes.error) setBrandRecords(brandRes.data || []);
        if (setRes.data) {
          setSettings({
            whatsapp_number: setRes.data.whatsapp_number || WHATSAPP_NUMBER,
            contact_email: setRes.data.contact_email || CONTACT_EMAIL,
            hero_title: setRes.data.hero_title || 'Industrial Automation Marketplace',
            hero_subtitle:
              setRes.data.hero_subtitle ||
              'Select a product category, pick your brand, and connect with verified authorized sellers nearest to your location.',
          });
        }
      } catch (err) {
        setLoadError(err.message || 'Could not connect to database.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const waClean = (settings.whatsapp_number || '').replace(/\D/g, '');

  const brands = useMemo(() => {
    const s = new Set(brandRecords.map((b) => b.name).filter(Boolean));
    products.forEach((p) => {
      if (p.brands?.name) s.add(p.brands.name);
    });
    return ['All', ...Array.from(s)];
  }, [products, brandRecords]);

  const seriesList = useMemo(() => {
    const list = products
      .filter((p) => brandFilter === 'All' || p.brands?.name === brandFilter)
      .map((p) => p.series_ref?.name || p.series)
      .filter(Boolean);
    return ['All', ...Array.from(new Set(list))];
  }, [products, brandFilter]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const seriesName = p.series_ref?.name || p.series || '';
      const subName = p.subcategories?.name || '';
      const matchSearch =
        !q ||
        (p.model_no || '').toLowerCase().includes(q) ||
        seriesName.toLowerCase().includes(q) ||
        (p.brands?.name || '').toLowerCase().includes(q) ||
        subName.toLowerCase().includes(q) ||
        (p.power_kw || '').toLowerCase().includes(q);
      const matchSub = subFilter === 'All' || subName === subFilter;
      const matchBrand = brandFilter === 'All' || p.brands?.name === brandFilter;
      const matchSeries = seriesFilter === 'All' || seriesName === seriesFilter;
      return matchSearch && matchSub && matchBrand && matchSeries;
    });
  }, [products, search, subFilter, brandFilter, seriesFilter]);

  function openEnquiry(product) {
    const seriesName = product.series_ref?.name || product.series || '';
    const autoMsg = `Quote required for:\nBrand: ${product.brands?.name || '—'}\nCategory: ${product.subcategories?.name || product.categories?.name || 'Industrial Automation'}\nSeries: ${seriesName || '—'}\nModel: ${product.model_no}\nPower: ${product.power_kw || '—'}\nQuantity: `;
    setSelected(product);
    setForm({ name: '', phone: '', city: '', message: autoMsg });
    setStatus({ type: '', text: '' });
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
          text: 'Enquiry saved! Our authorized supplier team will contact you shortly.',
        });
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
          <Link href="/" className="logo">
            Supplier<span>Zon</span>
          </Link>
          <div className="nav-links">
            <Link href="/sellers" className="nav-btn">Find Sellers</Link>
            <Link href="/become-supplier" className="nav-btn">Become a Seller</Link>
            <a
              href={`https://wa.me/${waClean}`}
              target="_blank"
              rel="noreferrer"
              className="nav-btn nav-btn-wa"
            >
              WhatsApp Quote
            </a>
            <Link href="/admin" className="nav-btn">Admin</Link>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div>
            <h1>{settings.hero_title}</h1>
            <p>{settings.hero_subtitle}</p>
          </div>
          <div className="hero-ctas">
            <Link href="/sellers" className="btn btn-sm">Find Nearby Sellers</Link>
            <Link href="/become-supplier" className="btn btn-outline btn-sm">List Your Company</Link>
          </div>
        </section>

        {/* 1. Product Categories (5-column clean white image tiles) */}
        {subcategories.length > 0 && (
          <section className="section-block">
            <div className="section-head">
              <h2>Shop by Product Category</h2>
              {subFilter !== 'All' && (
                <button className="reset-link" onClick={() => setSubFilter('All')}>
                  Show All Categories
                </button>
              )}
            </div>
            <div className="showcase-grid">
              {subcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className={`cat-tile ${subFilter === sub.name ? 'active' : ''}`}
                  onClick={() =>
                    setSubFilter((prev) => (prev === sub.name ? 'All' : sub.name))
                  }
                >
                  {sub.image_url ? (
                    <img src={sub.image_url} alt={sub.name} className="cat-tile-img" />
                  ) : (
                    <div className="cat-tile-placeholder">{sub.name}</div>
                  )}
                  <span className="cat-tile-name">{sub.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 2. Brands (5-column clean white logo tiles) */}
        {brandRecords.length > 0 && (
          <section className="section-block">
            <div className="section-head">
              <h2>Shop by Brand</h2>
              {brandFilter !== 'All' && (
                <button
                  className="reset-link"
                  onClick={() => {
                    setBrandFilter('All');
                    setSeriesFilter('All');
                  }}
                >
                  Show All Brands
                </button>
              )}
            </div>
            <div className="showcase-grid">
              {brandRecords.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  title={b.name}
                  className={`brand-tile ${brandFilter === b.name ? 'active' : ''}`}
                  onClick={() => {
                    setBrandFilter((prev) => (prev === b.name ? 'All' : b.name));
                    setSeriesFilter('All');
                  }}
                >
                  {b.logo_url ? (
                    <img src={b.logo_url} alt={b.name} className="brand-tile-logo" />
                  ) : (
                    <span className="brand-tile-fallback">{b.name}</span>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 3. Filters & Search */}
        <section className="filters">
          <input
            type="text"
            placeholder="Search model, series, brand, or kW..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={brandFilter}
            onChange={(e) => {
              setBrandFilter(e.target.value);
              setSeriesFilter('All');
            }}
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === 'All' ? 'All Brands' : b}
              </option>
            ))}
          </select>
          <select value={seriesFilter} onChange={(e) => setSeriesFilter(e.target.value)}>
            {seriesList.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All Series' : s}
              </option>
            ))}
          </select>
          <button
            className="btn btn-outline"
            onClick={() => {
              setSearch('');
              setSubFilter('All');
              setBrandFilter('All');
              setSeriesFilter('All');
            }}
          >
            Reset Filters
          </button>
        </section>

        {!loading && !loadError && (
          <div className="meta-bar">
            <span>
              Showing <strong>{filteredProducts.length}</strong> of {products.length} products
              {subFilter !== 'All' ? ` in ${subFilter}` : ''}
              {brandFilter !== 'All' ? ` • ${brandFilter}` : ''}
            </span>
            <Link href="/sellers" className="reset-link">
              View sellers for {brandFilter === 'All' ? 'all brands' : brandFilter} →
            </Link>
          </div>
        )}

        {loadError && <div className="error-box">{loadError}</div>}

        {loading ? (
          <div className="info-box">Loading catalog...</div>
        ) : !loadError && filteredProducts.length === 0 ? (
          <div className="info-box">
            No products found matching your filters. Add products from the <strong>Admin Panel</strong>.
          </div>
        ) : (
          <div className="grid">
            {filteredProducts.map((p) => {
              const seriesName = p.series_ref?.name || p.series || '—';
              const detailHref = p.slug ? `/products/${p.slug}` : null;
              return (
                <div key={p.id} className="card">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.model_no} className="card-img" />
                  ) : (
                    <div className="card-img-placeholder">
                      {p.brands?.name || 'SupplierZon'} • {p.model_no}
                    </div>
                  )}
                  <div className="card-body">
                    <div>
                      <div className="card-top">
                        <span className="badge">{p.brands?.name || 'Brand'}</span>
                        <span className="badge badge-sub">
                          {p.subcategories?.name || p.categories?.name || 'VFD'}
                        </span>
                      </div>
                      <h3>{p.model_no}</h3>
                      <div className="price-tag">{formatPriceRange(p.price_min, p.price_max)}</div>
                      <div className="specs">
                        <div className="spec-row">
                          <span className="spec-label">Series</span>
                          <span className="spec-val">{seriesName}</span>
                        </div>
                        <div className="spec-row">
                          <span className="spec-label">Power</span>
                          <span className="spec-val">{p.power_kw || '—'}</span>
                        </div>
                        <div className="spec-row">
                          <span className="spec-label">Voltage / Phase</span>
                          <span className="spec-val">
                            {p.voltage || '—'} {p.phase ? `(${p.phase})` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="btn-row">
                      <button className="btn" onClick={() => openEnquiry(p)}>
                        Get Quote
                      </button>
                      {detailHref && (
                        <Link href={detailHref} className="btn btn-outline">
                          Details
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <strong>SupplierZon</strong> — B2B Industrial Automation Marketplace
          </div>
          <div className="nav-links">
            <Link href="/sellers">Find Sellers</Link>
            <Link href="/become-supplier">Become a Seller</Link>
            <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
            <a href={`https://wa.me/${waClean}`} target="_blank" rel="noreferrer">
              WhatsApp: +{settings.whatsapp_number}
            </a>
          </div>
        </div>
      </footer>

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Enquiry: {selected.model_no}</h3>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>
              {selected.brands?.name} • {formatPriceRange(selected.price_min, selected.price_max)}
            </p>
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
                placeholder="e.g. Greater Noida, Pune"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <label>Requirement / Selected Product</label>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <div className="modal-actions">
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
                <a
                  href={`https://wa.me/${waClean}?text=${encodeURIComponent(form.message)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  Send on WhatsApp
                </a>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ marginTop: 8 }}
                onClick={() => setSelected(null)}
              >
                Close
              </button>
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
