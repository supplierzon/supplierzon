import { createClient } from '@supabase/supabase-js';

export const CONTACT_EMAIL = 'supplierzon@gmail.com';
export const WHATSAPP_NUMBER = '919876543210'; // Test number (country code ke saath, bina + ke)

let supabaseInstance = null;

export function getSupabase() {
  if (supabaseInstance) return supabaseInstance;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Supabase keys missing in Vercel Environment Variables.');
  }
  supabaseInstance = createClient(url, key);
  return supabaseInstance;
}

export function slugify(text) {
  return (text || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatPriceRange(min, max) {
  const nMin = min !== null && min !== undefined && min !== '' ? Number(min) : null;
  const nMax = max !== null && max !== undefined && max !== '' ? Number(max) : null;
  const fmt = (n) => `₹${n.toLocaleString('en-IN')}`;
  if (nMin && nMax) return `${fmt(nMin)} – ${fmt(nMax)}`;
  if (nMin) return `Starting ${fmt(nMin)}`;
  if (nMax) return `Up to ${fmt(nMax)}`;
  return 'Price on Request';
}

export function buildWhatsAppLink(product) {
  const text = product
    ? `Hi SupplierZon, I want a quote for:\nBrand: ${product.brands?.name || '—'}\nSeries: ${product.series_ref?.name || product.series || '—'}\nModel: ${product.model_no}\nPower: ${product.power_kw || '—'}`
    : 'Hi SupplierZon, I need a quote for industrial automation products.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
