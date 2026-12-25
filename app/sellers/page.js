'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getSupabase } from '../../lib/supabase';

export default function SellersPage() {
  const [brands, setBrands] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [buyerCity, setBuyerCity] = useState('');
  const [buyerState, setBuyerState] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const supabase = getSupabase();
        const [bRes, sRes] = await Promise.all([
          supabase.from('brands').select('id, name, logo_url').order('name'),
          supabase
            .from('sellers')
            .select('*, seller_brands(brand_id, brands(name))')
            .eq('status', 'approved')
            .order('company_name'),
        ]);
        if (bRes.error) setLoadError(`Brands error: ${bRes.error.message}`);
        if (sRes.error) setLoadError(`Sellers error: ${sRes.error.message}`);
        setBrands(bRes.data || []);
        setSellers(sRes.data || []);
      } catch (err) {
        setLoadError(err.message || 'Could not load sellers.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const rankedSellers = useMemo(() => {
    const cityQ = buyerCity.trim().toLowerCase();
    const stateQ = buyerState.trim().toLowerCase();

    return sellers
      .filter((s) => {
        if (!selectedBrand) return true;
        return (s.seller_brands || []).some(
          (sb) => String(sb.brand_id) === String(selectedBrand)
        );
      })
      .map((s) => {
        const sCity = (s.city || '').toLowerCase();
        const sState = (s.state || '').toLowerCase();
        let rank = 3;
        let matchLabel = 'Other Location';
        if (cityQ && sCity.includes(cityQ)) {
          rank = 1;
          matchLabel = 'Same City (Nearest)';
        } else if (stateQ && sState.includes(stateQ)) {
          rank = 2;
          matchLabel = 'Same State';
        }
        return { ...s, rank, matchLabel };
      })
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          (a.company_name || '').localeCompare(b.company_name || '')
      );
  }, [sellers, selectedBrand, buyerCity, buyerState]);

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="logo">
            Supplier<span>Zon</span>
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-btn">
              Products
            </Link>
            <Link href="/become-supplier" className="nav-btn nav-btn-wa">
              Become a Seller
            </Link>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div>
            <h1>Find Authorized Sellers Near You</h1>
            <p>
              Select a brand and enter your city/state to see verified sellers sorted closest to your location.
            </p>
          </div>
        </section>

        <section className="filters" style={{ gridTemplateColumns: '1fr 1fr 1fr auto' }}>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Your City (e.g. Greater Noida)"
            value={buyerCity}
            onChange={(e) => setBuyerCity(e.target.value)}
          />
          <input
            type="text"
            placeholder="Your State (e.g. Uttar Pradesh)"
            value={buyerState}
            onChange={(e) => setBuyerState(e.target.value)}
          />
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSelectedBrand('');
              setBuyerCity('');
              setBuyerState('');
            }}
          >
            Reset
          </button>
        </section>

        {loadError && <div className="error-box">{loadError}</div>}

        {loading ? (
          <div className="info-box">Loading sellers...</div>
        ) : rankedSellers.length === 0 ? (
          <div className="info-box">
            No approved sellers found for this selection yet.
          </div>
        ) : (
          <div className="grid">
            {rankedSellers.map((s) => {
              const waPhone = (s.phone || '').replace(/\D/g, '');
              return (
                <div key={s.id} className="card">
                  <div className="card-body">
                    <div>
                      <div className="card-top">
                        <span className="badge">
                          {s.city || '—'}, {s.state || '—'}
                        </span>
                        {(buyerCity || buyerState) && (
                          <span className="badge badge-sub">{s.matchLabel}</span>
                        )}
                      </div>
                      {s.logo_url && (
                        <img
                          src={s.logo_url}
                          alt={s.company_name || 'Seller logo'}
                          style={{ height: 48, objectFit: 'contain', marginBottom: 8 }}
                        />
                      )}
                      <h3>{s.company_name || 'Unnamed Seller'}</h3>
                      <div className="specs">
                        <div className="spec-row">
                          <span className="spec-label">Brands</span>
                          <span className="spec-val">
                            {(s.seller_brands || [])
                              .map((sb) => sb.brands?.name)
                              .filter(Boolean)
                              .join(', ') || '—'}
                          </span>
                        </div>
                        {s.gst_no && (
                          <div className="spec-row">
                            <span className="spec-label">GST</span>
                            <span className="spec-val">{s.gst_no}</span>
                          </div>
                        )}
                        {s.address && (
                          <div className="spec-row">
                            <span className="spec-label">Address</span>
                            <span className="spec-val">{s.address}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="btn-row">
                      {waPhone && (
                        <a
                          href={`https://wa.me/${waPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn"
                        >
                          WhatsApp Seller
                        </a>
                      )}
                      {s.email && (
                        <a href={`mailto:${s.email}`} className="btn btn-outline">
                          Email
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
