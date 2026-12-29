'use client';

import { useEffect, useMemo, useState } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  getSupabase,
} from '../../lib/supabase';

export default function SellersPage() {
  const [brands, setBrands] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [settings, setSettings] = useState({
    whatsapp_number: WHATSAPP_NUMBER,
    contact_email: CONTACT_EMAIL,
  });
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
        const [bRes, sRes, setRes] = await Promise.all([
          supabase.from('brands').select('id, name, logo_url').order('name'),
          supabase
            .from('sellers')
            .select('*, seller_brands(brand_id, brands(name))')
            .eq('status', 'approved')
            .order('company_name'),
          supabase
            .from('site_settings')
            .select('whatsapp_number, contact_email')
            .eq('id', 1)
            .maybeSingle(),
        ]);
        if (bRes.error) setLoadError(`Brands error: ${bRes.error.message}`);
        if (sRes.error) setLoadError(`Sellers error: ${sRes.error.message}`);
        setBrands(bRes.data || []);
        setSellers(sRes.data || []);
        if (setRes.data) {
          setSettings({
            whatsapp_number: setRes.data.whatsapp_number || WHATSAPP_NUMBER,
            contact_email: setRes.data.contact_email || CONTACT_EMAIL,
          });
        }
      } catch (err) {
        setLoadError(err.message || 'Could not load sellers.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const waClean = (settings.whatsapp_number || '').replace(/\D/g, '');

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
      <Header whatsappNumber={waClean} />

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

      <Footer whatsappNumber={waClean} contactEmail={settings.contact_email} />
    </>
  );
}
