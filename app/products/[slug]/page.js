import Link from 'next/link';
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  buildWhatsAppLink,
  formatPriceRange,
  getSupabase,
} from '../../../lib/supabase';
import BrandSellers from '../../../components/BrandSellers';

export const dynamic = 'force-dynamic';

async function fetchProduct(slug) {
  const supabase = getSupabase();
  const { data } = await supabase
    .from('products')
    .select('*, brands(name), categories(name), subcategories(name), series_ref:series(name)')
    .eq('slug', slug)
    .eq('status', 'live')
    .single();
  return data;
}

async function fetchSettings() {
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
}

export async function generateMetadata({ params }) {
  try {
    const product = await fetchProduct(params.slug);
    if (!product) return { title: 'Product Not Found | SupplierZon' };
    return {
      title: product.seo_title || `${product.brands?.name || ''} ${product.model_no} | SupplierZon`,
      description:
        product.seo_description ||
        product.description ||
        `Get quote for ${product.brands?.name || ''} ${product.model_no} (${product.power_kw || ''}) from verified authorized dealers on SupplierZon.`,
    };
  } catch {
    return { title: 'Product Details | SupplierZon' };
  }
}

export default async function ProductDetail({ params }) {
  const [product, settings] = await Promise.all([
    fetchProduct(params.slug),
    fetchSettings(),
  ]);

  if (!product) {
    return (
      <main className="container">
        <div className="info-box">
          <p style={{ marginBottom: 14 }}>Product not found.</p>
          <Link href="/" className="btn btn-primary btn-sm">
            Back to Catalog
          </Link>
        </div>
      </main>
    );
  }

  const seriesName = product.series_ref?.name || product.series || '—';
  const contactEmail = settings.contact_email;
  const waNumber = settings.whatsapp_number;
  const waText = encodeURIComponent(
    `Hi, I need a quote for:\nBrand: ${product.brands?.name || '—'}\nModel: ${product.model_no}\nPower: ${product.power_kw || '—'}`
  );
  const waHref = waNumber ? `https://wa.me/${waNumber}?text=${waText}` : buildWhatsAppLink(product);

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="logo">
            Supplier<span>Zon</span>
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-btn">
              ← Back to Catalog
            </Link>
            <Link href="/sellers" className="nav-btn">
              Find Sellers
            </Link>
            <a href={`mailto:${contactEmail}`} className="nav-btn">
              {contactEmail}
            </a>
          </div>
        </div>
      </header>

      <main className="container">
        <nav style={{ fontSize: 13, color: '#64748b', marginBottom: 14 }}>
          <Link href="/" style={{ color: '#2563eb' }}>Home</Link>
          {product.subcategories?.name && <> / <span>{product.subcategories.name}</span></>}
          {product.brands?.name && <> / <span>{product.brands.name}</span></>}
          <> / <strong style={{ color: '#0f172a' }}>{product.model_no}</strong></>
        </nav>

        <div className="detail-card">
          <div>
            {product.image_url ? (
              <img src={product.image_url} alt={product.model_no} className="detail-img" />
            ) : (
              <div className="card-img-placeholder" style={{ height: 320, borderRadius: 10 }}>
                No image uploaded
              </div>
            )}
          </div>

          <div>
            <div className="card-top">
              <span className="badge">{product.brands?.name || 'Brand'}</span>
              <span className="badge badge-sub">
                {product.subcategories?.name || product.categories?.name || 'Industrial Automation'}
              </span>
            </div>
            <h1 style={{ fontSize: 28, marginBottom: 6 }}>{product.model_no}</h1>
            <div className="price-tag" style={{ fontSize: 20 }}>
              {formatPriceRange(product.price_min, product.price_max)}
            </div>

            {product.description && (
              <p style={{ color: '#334155', marginBottom: 16 }}>{product.description}</p>
            )}

            <div className="specs">
              <div className="spec-row">
                <span className="spec-label">Brand</span>
                <span className="spec-val">{product.brands?.name || '—'}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Series</span>
                <span className="spec-val">{seriesName}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Power Rating</span>
                <span className="spec-val">{product.power_kw || '—'}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Voltage</span>
                <span className="spec-val">{product.voltage || '—'}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Phase</span>
                <span className="spec-val">{product.phase || '—'}</span>
              </div>
            </div>

            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="specs" style={{ marginTop: 12 }}>
                {Object.entries(product.specs)
                  .filter(([, val]) => val && String(val).trim() !== '')
                  .map(([key, val]) => (
                    <div className="spec-row" key={key}>
                      <span className="spec-label">{key}</span>
                      <span className="spec-val">{val}</span>
                    </div>
                  ))}
              </div>
            )}

            {product.details && (
              <div style={{ marginBottom: 18, marginTop: 14 }}>
                <h3 style={{ fontSize: 15, marginBottom: 6 }}>Technical Details</h3>
                <p style={{ whiteSpace: 'pre-line', fontSize: 14, color: '#334155' }}>
                  {product.details}
                </p>
              </div>
            )}

            <div className="btn-row" style={{ flexWrap: 'wrap' }}>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="btn"
                style={{ flex: 1 }}
              >
                Get Quote on WhatsApp
              </a>
              <a
                href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Quote for ${product.brands?.name || ''} ${product.model_no}`)}`}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                Email Enquiry
              </a>
            </div>
          </div>
        </div>

        <BrandSellers
          brandId={product.brand_id}
          brandName={product.brands?.name}
          productModel={product.model_no}
        />
      </main>
    </>
  );
}
