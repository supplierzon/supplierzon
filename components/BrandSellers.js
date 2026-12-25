'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getSupabase } from '../lib/supabase';

export default function BrandSellers({ brandId, brandName, productModel }) {
  const [sellers, setSellers] = useState([]);
  const [buyerCity, setBuyerCity] = useState('');
  const [buyerState, setBuyerState] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const supabase = getSupabase();
        const { data } = await supabase
          .from('sellers')
          .select('*, seller_brands(brand_id)')
          .eq('status', 'approved')
          .order('company_name');

        if (!active) return;
        const filtered = (data || []).filter((s) =>
          brandId
            ? (s.seller_brands || []).some((sb) => String(sb.brand_id) === String(brandId))
            : true
        );
        setSellers(filtered);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [brandId]);

  const rankedSellers = useMemo(() => {
    const cityQ = buyerCity.trim().toLowerCase();
    const stateQ = buyerState.trim().toLowerCase();

    return sellers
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
  }, [sellers, buyerCity, buyerState]);

  const waMsg = encodeURIComponent(
    `Hi, I am looking for ${brandName || ''} ${productModel || ''}. Please share price and availability.`
  );

  return (
    <section className="section-block" style={{ marginTop: 28 }}>
      <div className="section-head" style={{ flexWrap: 'wrap' }}>
        <h2>Authorized {brandName || ''} Sellers Near You</h2>
        <Link href="/become-supplier" className="reset-link">
          Become a Seller →
        </Link>
      </div>

      <div className="filters" style={{ gridTemplateColumns: '1fr 1fr auto', marginBottom: 16 }}>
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
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => {
            setBuyerCity('');
            setBuyerState('');
          }}
        >
          Reset
        </button>
      </div>

      {loading ? (
        <div className="info-box">Loading sellers...</div>
      ) : rankedSellers.length === 0 ? (
        <div className="info-box">
          No approved sellers listed for {brandName || 'this brand'} yet. Use the quote button above to enquire directly.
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
                        style={{ height: 42, objectFit: 'contain', marginBottom: 8 }}
                      />
                    )}
                    <h3>{s.company_name || 'Unnamed Seller'}</h3>
                    <div className="specs">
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
                        href={`https://wa.me/${waPhone}?text=${waMsg}`}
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
    </section>
  );
}
