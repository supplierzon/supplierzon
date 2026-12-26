'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { formatPriceRange, getSupabase, slugify } from '../../lib/supabase';
import SpecsInput from '../../components/SpecsInput';
import BulkProductImport from '../../components/BulkProductImport';

const emptyProduct = {
  category_id: '',
  subcategory_id: '',
  brand_id: '',
  series_id: '',
  model_no: '',
  slug: '',
  power_kw: '',
  voltage: '',
  phase: '',
  price_min: '',
  price_max: '',
  image_url: '',
  description: '',
  details: '',
  seo_title: '',
  seo_description: '',
  specs: {},
  status: 'draft',
};

const emptySeller = {
  company_name: '',
  logo_url: '',
  gst_no: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  email: '',
  status: 'approved',
};

const emptySettings = {
  whatsapp_number: '919876543210',
  contact_email: 'supplierzon@gmail.com',
  hero_title: 'Industrial Automation Marketplace',
  hero_subtitle:
    'Select a product category, pick your brand, and connect with verified authorized sellers nearest to your location.',
};

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const loadedUserIdRef = useRef(null);

  const [tab, setTab] = useState('products');
  const [productPage, setProductPage] = useState(1);
  const PRODUCTS_PER_PAGE = 50;
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [seriesList, setSeriesList] = useState([]);
  const [products, setProducts] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [settings, setSettings] = useState(emptySettings);

  // Edit IDs
  const [editProductId, setEditProductId] = useState(null);
  const [editSellerId, setEditSellerId] = useState(null);
  const [editCatId, setEditCatId] = useState(null);
  const [editSubId, setEditSubId] = useState(null);
  const [editBrandId, setEditBrandId] = useState(null);
  const [editSeriesId, setEditSeriesId] = useState(null);

  // Forms
  const [pForm, setPForm] = useState(emptyProduct);
  const [imageFile, setImageFile] = useState(null);

  const [newCat, setNewCat] = useState('');
  const [newSub, setNewSub] = useState({
    category_id: '',
    name: '',
    image_url: '',
    spec_fields: '',
  });
  const [subImageFile, setSubImageFile] = useState(null);
  const [newBrand, setNewBrand] = useState({ name: '', logo_url: '' });
  const [brandLogoFile, setBrandLogoFile] = useState(null);
  const [newSeries, setNewSeries] = useState({ brand_id: '', subcategory_id: '', name: '' });

  const [sForm, setSForm] = useState(emptySeller);
  const [sellerLogoFile, setSellerLogoFile] = useState(null);
  const [sellerBrandIds, setSellerBrandIds] = useState([]);

  useEffect(() => {
    const supabase = getSupabase();

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, sess) => {
      if (event === 'SIGNED_OUT') {
        loadedUserIdRef.current = null;
        setSession(null);
        return;
      }
      if (sess?.user?.id) {
        setSession((prev) => (prev?.user?.id === sess.user.id ? prev : sess));
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;
    if (userId && loadedUserIdRef.current !== userId) {
      loadedUserIdRef.current = userId;
      loadAll();
    }
  }, [session?.user?.id]);

  async function loadAll() {
    const supabase = getSupabase();
    const [cRes, scRes, bRes, sRes, pRes, selRes, eRes, setRes] = await Promise.all([
      supabase.from('categories').select('*').order('name'),
      supabase.from('subcategories').select('*, categories(name)').order('name'),
      supabase.from('brands').select('*').order('name'),
      supabase.from('series').select('*, brands(name), subcategories(name)').order('name'),
      supabase
        .from('products')
        .select('*, brands(name), subcategories(name), series_ref:series(name)')
        .order('id', { ascending: false }),
      supabase
        .from('sellers')
        .select('*, seller_brands(brand_id, brands(name))')
        .order('id', { ascending: false }),
      supabase.from('enquiries').select('*, products(model_no)').order('id', { ascending: false }),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ]);
    setCategories(cRes.data || []);
    setSubcategories(scRes.data || []);
    setBrands(bRes.data || []);
    setSeriesList(sRes.data || []);
    setProducts(pRes.data || []);
    setSellers(selRes.data || []);
    setEnquiries(eRes.data || []);
    if (setRes.data) {
      setSettings({
        whatsapp_number: setRes.data.whatsapp_number || emptySettings.whatsapp_number,
        contact_email: setRes.data.contact_email || emptySettings.contact_email,
        hero_title: setRes.data.hero_title || emptySettings.hero_title,
        hero_subtitle: setRes.data.hero_subtitle || emptySettings.hero_subtitle,
      });
    }
  }

  async function uploadImage(file, prefix) {
    const supabase = getSupabase();
    const ext = file.name.split('.').pop();
    const filePath = `${prefix}-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('product-images')
      .upload(filePath, file);
    if (upErr) throw upErr;
    const { data: pub } = supabase.storage.from('product-images').getPublicUrl(filePath);
    return pub.publicUrl;
  }

  async function handleLogin(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg({ type: 'err', text: error.message });
  }

  async function handleLogout() {
    const supabase = getSupabase();
    await supabase.auth.signOut();
  }

  // ---------- PRODUCTS ----------
  function startEditProduct(p) {
    setEditProductId(p.id);
    setImageFile(null);
    setPForm({
      category_id: p.category_id || '',
      subcategory_id: p.subcategory_id || '',
      brand_id: p.brand_id || '',
      series_id: p.series_id || '',
      model_no: p.model_no || '',
      slug: p.slug || '',
      power_kw: p.power_kw || '',
      voltage: p.voltage || '',
      phase: p.phase || '',
      price_min: p.price_min ?? '',
      price_max: p.price_max ?? '',
      image_url: p.image_url || '',
      description: p.description || '',
      details: p.details || '',
      seo_title: p.seo_title || '',
      seo_description: p.seo_description || '',
      specs: p.specs || {},
      status: p.status || 'draft',
    });
    setMsg({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveProduct(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const supabase = getSupabase();
    let finalImageUrl = pForm.image_url.trim() || null;

    if (imageFile) {
      try {
        finalImageUrl = await uploadImage(imageFile, `prod-${slugify(pForm.model_no)}`);
      } catch (upErr) {
        setMsg({ type: 'err', text: `Image upload failed: ${upErr.message}` });
        return;
      }
    }

    const brandName = brands.find((b) => String(b.id) === String(pForm.brand_id))?.name || '';
    const autoSlug = pForm.slug.trim() || slugify(`${brandName} ${pForm.model_no}`);
    const selectedSeries = seriesList.find((s) => String(s.id) === String(pForm.series_id));

    const payload = {
      category_id: pForm.category_id ? Number(pForm.category_id) : null,
      subcategory_id: pForm.subcategory_id ? Number(pForm.subcategory_id) : null,
      brand_id: pForm.brand_id ? Number(pForm.brand_id) : null,
      series_id: pForm.series_id ? Number(pForm.series_id) : null,
      series: selectedSeries?.name || null,
      model_no: pForm.model_no.trim(),
      slug: autoSlug,
      power_kw: pForm.power_kw.trim() || null,
      voltage: pForm.voltage.trim() || null,
      phase: pForm.phase.trim() || null,
      price_min: pForm.price_min !== '' ? Number(pForm.price_min) : null,
      price_max: pForm.price_max !== '' ? Number(pForm.price_max) : null,
      image_url: finalImageUrl,
      description: pForm.description.trim() || null,
      details: pForm.details.trim() || null,
      seo_title: pForm.seo_title.trim() || null,
      seo_description: pForm.seo_description.trim() || null,
      specs: pForm.specs || {},
      status: pForm.status || 'draft',
    };

    const { error } = editProductId
      ? await supabase.from('products').update(payload).eq('id', editProductId)
      : await supabase.from('products').insert([payload]);

    if (error) {
      setMsg({ type: 'err', text: error.message });
    } else {
      setMsg({
        type: 'ok',
        text: editProductId
          ? `Product "${payload.model_no}" updated.`
          : `Product "${payload.model_no}" added successfully.`,
      });
      setEditProductId(null);
      setPForm(emptyProduct);
      setImageFile(null);
      loadAll();
    }
  }

  async function updateProductStatus(id, status) {
    const supabase = getSupabase();
    const { error } = await supabase.from('products').update({ status }).eq('id', id);
    if (error) setMsg({ type: 'err', text: error.message });
    else {
      setMsg({ type: 'ok', text: `Product status updated to "${status}".` });
      loadAll();
    }
  }

  // ---------- SELLERS ----------
  function startEditSeller(s) {
    setEditSellerId(s.id);
    setSellerLogoFile(null);
    setSForm({
      company_name: s.company_name || '',
      logo_url: s.logo_url || '',
      gst_no: s.gst_no || '',
      address: s.address || '',
      city: s.city || '',
      state: s.state || '',
      pincode: s.pincode || '',
      phone: s.phone || '',
      email: s.email || '',
      status: s.status || 'approved',
    });
    setSellerBrandIds((s.seller_brands || []).map((sb) => sb.brand_id).filter(Boolean));
    setMsg({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveSeller(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (sellerBrandIds.length === 0) {
      setMsg({ type: 'err', text: 'Select at least one brand for this seller.' });
      return;
    }

    const supabase = getSupabase();
    let logoUrl = sForm.logo_url.trim() || null;

    if (sellerLogoFile) {
      try {
        logoUrl = await uploadImage(sellerLogoFile, `seller-${slugify(sForm.company_name)}`);
      } catch (err) {
        setMsg({ type: 'err', text: `Seller logo upload failed: ${err.message}` });
        return;
      }
    }

    const payload = {
      company_name: sForm.company_name.trim(),
      logo_url: logoUrl,
      gst_no: sForm.gst_no.trim() || null,
      address: sForm.address.trim() || null,
      city: sForm.city.trim(),
      state: sForm.state.trim(),
      pincode: sForm.pincode.trim() || null,
      phone: sForm.phone.trim(),
      email: sForm.email.trim() || null,
      status: sForm.status,
    };

    let sellerId = editSellerId;
    if (editSellerId) {
      const { error } = await supabase.from('sellers').update(payload).eq('id', editSellerId);
      if (error) {
        setMsg({ type: 'err', text: error.message });
        return;
      }
      await supabase.from('seller_brands').delete().eq('seller_id', editSellerId);
    } else {
      const { data: inserted, error } = await supabase
        .from('sellers')
        .insert([payload])
        .select('id')
        .single();
      if (error) {
        setMsg({ type: 'err', text: error.message });
        return;
      }
      sellerId = inserted.id;
    }

    const links = sellerBrandIds.map((bid) => ({ seller_id: sellerId, brand_id: bid }));
    const { error: linkErr } = await supabase.from('seller_brands').insert(links);
    if (linkErr) {
      setMsg({ type: 'err', text: `Seller saved, but brand link failed: ${linkErr.message}` });
    } else {
      setMsg({
        type: 'ok',
        text: editSellerId
          ? `Seller "${sForm.company_name}" updated.`
          : `Seller "${sForm.company_name}" added successfully.`,
      });
    }

    setEditSellerId(null);
    setSForm(emptySeller);
    setSellerLogoFile(null);
    setSellerBrandIds([]);
    loadAll();
  }

  async function updateSellerStatus(id, status) {
    const supabase = getSupabase();
    const { error } = await supabase.from('sellers').update({ status }).eq('id', id);
    if (error) setMsg({ type: 'err', text: error.message });
    else {
      setMsg({ type: 'ok', text: `Seller status updated to "${status}".` });
      loadAll();
    }
  }

  // ---------- CATALOG ----------
  async function saveCategory(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const supabase = getSupabase();
    const payload = { name: newCat.trim(), slug: slugify(newCat), is_active: true };
    const { error } = editCatId
      ? await supabase.from('categories').update(payload).eq('id', editCatId)
      : await supabase.from('categories').insert([payload]);
    if (error) setMsg({ type: 'err', text: error.message });
    else {
      setMsg({ type: 'ok', text: editCatId ? 'Category updated.' : 'Category added.' });
      setEditCatId(null);
      setNewCat('');
      loadAll();
    }
  }

  async function saveSubcategory(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const supabase = getSupabase();
    let imgUrl = newSub.image_url.trim() || null;

    if (subImageFile) {
      try {
        imgUrl = await uploadImage(subImageFile, `sub-${slugify(newSub.name)}`);
      } catch (err) {
        setMsg({ type: 'err', text: `Image upload failed: ${err.message}` });
        return;
      }
    }

    const payload = {
      category_id: Number(newSub.category_id),
      name: newSub.name.trim(),
      slug: slugify(newSub.name),
      image_url: imgUrl,
      spec_fields: newSub.spec_fields.trim() || null,
      is_active: true,
    };

    const { error } = editSubId
      ? await supabase.from('subcategories').update(payload).eq('id', editSubId)
      : await supabase.from('subcategories').insert([payload]);

    if (error) setMsg({ type: 'err', text: error.message });
    else {
      setMsg({ type: 'ok', text: editSubId ? 'Sub-category updated.' : 'Sub-category added.' });
      setEditSubId(null);
      setNewSub({ category_id: '', name: '', image_url: '', spec_fields: '' });
      setSubImageFile(null);
      loadAll();
    }
  }

  async function saveBrand(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const supabase = getSupabase();
    let logoUrl = newBrand.logo_url.trim() || null;

    if (brandLogoFile) {
      try {
        logoUrl = await uploadImage(brandLogoFile, `brand-${slugify(newBrand.name)}`);
      } catch (err) {
        setMsg({ type: 'err', text: `Logo upload failed: ${err.message}` });
        return;
      }
    }

    const payload = {
      name: newBrand.name.trim(),
      slug: slugify(newBrand.name),
      logo_url: logoUrl,
    };

    const { error } = editBrandId
      ? await supabase.from('brands').update(payload).eq('id', editBrandId)
      : await supabase.from('brands').insert([payload]);

    if (error) setMsg({ type: 'err', text: error.message });
    else {
      setMsg({ type: 'ok', text: editBrandId ? 'Brand updated.' : `Brand "${newBrand.name}" saved.` });
      setEditBrandId(null);
      setNewBrand({ name: '', logo_url: '' });
      setBrandLogoFile(null);
      loadAll();
    }
  }

  async function saveSeries(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const supabase = getSupabase();
    const bName = brands.find((b) => String(b.id) === String(newSeries.brand_id))?.name || '';
    const payload = {
      brand_id: Number(newSeries.brand_id),
      subcategory_id: newSeries.subcategory_id ? Number(newSeries.subcategory_id) : null,
      name: newSeries.name.trim(),
      slug: slugify(`${bName} ${newSeries.name}`),
    };

    const { error } = editSeriesId
      ? await supabase.from('series').update(payload).eq('id', editSeriesId)
      : await supabase.from('series').insert([payload]);

    if (error) setMsg({ type: 'err', text: error.message });
    else {
      setMsg({ type: 'ok', text: editSeriesId ? 'Series updated.' : 'Series added.' });
      setEditSeriesId(null);
      setNewSeries({ brand_id: '', subcategory_id: '', name: '' });
      loadAll();
    }
  }

  // ---------- SETTINGS ----------
  async function saveSettings(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const supabase = getSupabase();
    const { error } = await supabase.from('site_settings').upsert({
      id: 1,
      whatsapp_number: settings.whatsapp_number.trim(),
      contact_email: settings.contact_email.trim(),
      hero_title: settings.hero_title.trim(),
      hero_subtitle: settings.hero_subtitle.trim(),
    });
    if (error) setMsg({ type: 'err', text: error.message });
    else setMsg({ type: 'ok', text: 'Site settings saved successfully.' });
  }

  async function deleteRow(table, id) {
    if (!confirm('Delete this item?')) return;
    const supabase = getSupabase();
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) setMsg({ type: 'err', text: error.message });
    else loadAll();
  }

  if (authLoading) return <div className="container"><div className="info-box">Loading...</div></div>;

  if (!session) {
    return (
      <main className="container" style={{ maxWidth: 420, marginTop: 60 }}>
        <div className="panel">
          <h1 style={{ fontSize: 22, marginBottom: 6 }}>SupplierZon Admin Login</h1>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 14 }}>
            Sign in with your Supabase Auth email and password.
          </p>
          <form onSubmit={handleLogin}>
            <label className="form-label">Email</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" style={{ marginTop: 14 }}>
              Login
            </button>
          </form>
          {msg.text && <div className="status-err">{msg.text}</div>}
          <Link href="/" style={{ display: 'block', textAlign: 'center', marginTop: 14, fontSize: 13, color: '#2563eb' }}>
            ← Back to Website
          </Link>
        </div>
      </main>
    );
  }

  const pendingCount = sellers.filter((s) => s.status === 'pending').length;
  const sortedProducts = [...products].sort((a, b) => {
  const aLive = a.status === 'live' ? 1 : 0;
  const bLive = b.status === 'live' ? 1 : 0;
  if (aLive !== bLive) return aLive - bLive; // draft upar, live neeche
  return (b.id || 0) - (a.id || 0);
});
const totalProductPages = Math.max(1, Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE));
const safeProductPage = Math.min(productPage, totalProductPages);
const paginatedProducts = sortedProducts.slice(
  (safeProductPage - 1) * PRODUCTS_PER_PAGE,
  safeProductPage * PRODUCTS_PER_PAGE
);

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="logo">
            Supplier<span>Zon</span> Admin
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-btn">View Website</Link>
            <Link href="/sellers" className="nav-btn">Sellers Page</Link>
            <button onClick={handleLogout} className="nav-btn" style={{ cursor: 'pointer' }}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="admin-tabs">
          <button
            className={`pill ${tab === 'products' ? 'active' : ''}`}
            onClick={() => { setTab('products'); setMsg({ type: '', text: '' }); }}
          >
            Products ({products.length})
          </button>
          <button
            className={`pill ${tab === 'sellers' ? 'active' : ''}`}
            onClick={() => { setTab('sellers'); setMsg({ type: '', text: '' }); }}
          >
            Sellers ({sellers.length}){pendingCount > 0 ? ` • ${pendingCount} Pending` : ''}
          </button>
          <button
            className={`pill ${tab === 'catalog' ? 'active' : ''}`}
            onClick={() => { setTab('catalog'); setMsg({ type: '', text: '' }); }}
          >
            Categories / Brands / Series
          </button>
          <button
            className={`pill ${tab === 'enquiries' ? 'active' : ''}`}
            onClick={() => { setTab('enquiries'); setMsg({ type: '', text: '' }); }}
          >
            Enquiries ({enquiries.length})
          </button>
          <button
            className={`pill ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => { setTab('settings'); setMsg({ type: '', text: '' }); }}
          >
            Site Settings
          </button>
        </div>

        {msg.text && (
          <div className={msg.type === 'ok' ? 'status-ok' : 'status-err'} style={{ marginBottom: 16 }}>
            {msg.text}
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <>
            <BulkProductImport
              categories={categories}
              subcategories={subcategories}
              brands={brands}
              seriesList={seriesList}
               onDone={() => { setProductPage(1); loadAll(); }}
            />

            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: 18 }}>
                  {editProductId ? 'Edit Product' : 'Add New Product'}
                </h2>
                {editProductId && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => { setEditProductId(null); setPForm(emptyProduct); setImageFile(null); }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <form onSubmit={saveProduct} className="form-grid">
                <div>
                  <label className="form-label">Main Category</label>
                  <select
                    className="form-select"
                    value={pForm.category_id}
                    onChange={(e) => setPForm({ ...pForm, category_id: e.target.value })}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Sub-category</label>
                  <select
                    className="form-select"
                    value={pForm.subcategory_id}
                    onChange={(e) => setPForm({ ...pForm, subcategory_id: e.target.value })}
                  >
                    <option value="">Select sub-category</option>
                    {subcategories.map((sc) => (
                      <option key={sc.id} value={sc.id}>{sc.name}</option>
                    ))}
                  </select>
                </div>
                <SpecsInput
                  fieldsText={subcategories.find((sc) => String(sc.id) === String(pForm.subcategory_id))?.spec_fields}
                  specs={pForm.specs}
                  onChange={(nextSpecs) => setPForm({ ...pForm, specs: nextSpecs })}
                />
                <div>
                  <label className="form-label">Brand *</label>
                  <select
                    required
                    className="form-select"
                    value={pForm.brand_id}
                    onChange={(e) => setPForm({ ...pForm, brand_id: e.target.value, series_id: '' })}
                  >
                    <option value="">Select brand</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Series</label>
                  <select
                    className="form-select"
                    value={pForm.series_id}
                    onChange={(e) => setPForm({ ...pForm, series_id: e.target.value })}
                  >
                    <option value="">Select series</option>
                    {seriesList
                      .filter((s) => !pForm.brand_id || String(s.brand_id) === String(pForm.brand_id))
                      .map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Model No. *</label>
                  <input
                    required
                    className="form-input"
                    placeholder="e.g. VFD015EL43A"
                    value={pForm.model_no}
                    onChange={(e) => setPForm({ ...pForm, model_no: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">URL Slug (optional)</label>
                  <input
                    className="form-input"
                    placeholder="delta-vfd015el43a"
                    value={pForm.slug}
                    onChange={(e) => setPForm({ ...pForm, slug: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Power (kW / HP)</label>
                  <input
                    className="form-input"
                    placeholder="e.g. 1.5 kW (2 HP)"
                    value={pForm.power_kw}
                    onChange={(e) => setPForm({ ...pForm, power_kw: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Voltage / Phase</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="form-input"
                      placeholder="415V"
                      value={pForm.voltage}
                      onChange={(e) => setPForm({ ...pForm, voltage: e.target.value })}
                    />
                    <input
                      className="form-input"
                      placeholder="3 Phase"
                      value={pForm.phase}
                      onChange={(e) => setPForm({ ...pForm, phase: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label">Price Min (₹, optional)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={pForm.price_min}
                    onChange={(e) => setPForm({ ...pForm, price_min: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Price Max (₹, optional)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={pForm.price_max}
                    onChange={(e) => setPForm({ ...pForm, price_max: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Upload Product Image (File)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-input"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div>
                  <label className="form-label">OR Image URL</label>
                  <input
                    className="form-input"
                    placeholder="https://..."
                    value={pForm.image_url}
                    onChange={(e) => setPForm({ ...pForm, image_url: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={pForm.status}
                    onChange={(e) => setPForm({ ...pForm, status: e.target.value })}
                  >
                    <option value="draft">Draft (Hidden)</option>
                    <option value="live">Live (Approved)</option>
                  </select>
                </div>
                <div className="form-full">
                  <label className="form-label">Short Description</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={pForm.description}
                    onChange={(e) => setPForm({ ...pForm, description: e.target.value })}
                  />
                </div>
                <div className="form-full">
                  <label className="form-label">Technical Details / Features</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={pForm.details}
                    onChange={(e) => setPForm({ ...pForm, details: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">SEO Title</label>
                  <input
                    className="form-input"
                    value={pForm.seo_title}
                    onChange={(e) => setPForm({ ...pForm, seo_title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">SEO Meta Description</label>
                  <input
                    className="form-input"
                    value={pForm.seo_description}
                    onChange={(e) => setPForm({ ...pForm, seo_description: e.target.value })}
                  />
                </div>
                <div className="form-full">
                  <button type="submit" className="btn btn-primary">
                    {editProductId ? 'Update Product' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>

            <div className="panel table-wrap">
              <h2 style={{ fontSize: 18, marginBottom: 12 }}>All Products</h2>
              <table>
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>Brand</th>
                    <th>Category</th>
                    <th>Series</th>
                    <th>Price Range</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedProducts.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.model_no}</strong></td>
                      <td>{p.brands?.name || '—'}</td>
                      <td>{p.subcategories?.name || '—'}</td>
                      <td>{p.series_ref?.name || p.series || '—'}</td>
                      <td>{formatPriceRange(p.price_min, p.price_max)}</td>
                      <td>
                        <span className={`badge ${p.status === 'live' ? '' : 'badge-sub'}`}>
                          {p.status || 'draft'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button className="btn btn-outline btn-sm" onClick={() => startEditProduct(p)}>
                            Edit
                          </button>
                          {p.status !== 'live' ? (
                            <button
                              className="btn btn-sm"
                              onClick={() => updateProductStatus(p.id, 'live')}
                            >
                              Approve
                            </button>
                          ) : (
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => updateProductStatus(p.id, 'draft')}
                            >
                              Hide
                            </button>
                          )}
                          <button className="btn btn-danger btn-sm" onClick={() => deleteRow('products', p.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
                    {totalProductPages > 1 && (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 14,
      flexWrap: 'wrap',
      gap: 10,
    }}
  >
    <span style={{ fontSize: 13, color: '#64748b' }}>
      Page {safeProductPage} of {totalProductPages} (Total: {sortedProducts.length} products)
    </span>
    <div style={{ display: 'flex', gap: 8 }}>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={safeProductPage <= 1}
        onClick={() => setProductPage((p) => Math.max(1, p - 1))}
      >
        ← Previous
      </button>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={safeProductPage >= totalProductPages}
        onClick={() => setProductPage((p) => Math.min(totalProductPages, p + 1))}
      >
        Next →
      </button>
    </div>
  </div>
)}
            </div>
          </>
        )}

        {/* SELLERS TAB */}
        {tab === 'sellers' && (
          <>
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: 18 }}>
                  {editSellerId ? 'Edit Seller' : 'Add Seller Manually'}
                </h2>
                {editSellerId && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditSellerId(null);
                      setSForm(emptySeller);
                      setSellerLogoFile(null);
                      setSellerBrandIds([]);
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <form onSubmit={saveSeller} className="form-grid">
                <div>
                  <label className="form-label">Company Name *</label>
                  <input
                    required
                    className="form-input"
                    value={sForm.company_name}
                    onChange={(e) => setSForm({ ...sForm, company_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">GST Number</label>
                  <input
                    className="form-input"
                    value={sForm.gst_no}
                    onChange={(e) => setSForm({ ...sForm, gst_no: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Phone / WhatsApp *</label>
                  <input
                    required
                    className="form-input"
                    value={sForm.phone}
                    onChange={(e) => setSForm({ ...sForm, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={sForm.email}
                    onChange={(e) => setSForm({ ...sForm, email: e.target.value })}
                  />
                </div>
                <div className="form-full">
                  <label className="form-label">Address</label>
                  <input
                    className="form-input"
                    value={sForm.address}
                    onChange={(e) => setSForm({ ...sForm, address: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">City *</label>
                  <input
                    required
                    className="form-input"
                    value={sForm.city}
                    onChange={(e) => setSForm({ ...sForm, city: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">State *</label>
                  <input
                    required
                    className="form-input"
                    value={sForm.state}
                    onChange={(e) => setSForm({ ...sForm, state: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Pincode</label>
                  <input
                    className="form-input"
                    value={sForm.pincode}
                    onChange={(e) => setSForm({ ...sForm, pincode: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={sForm.status}
                    onChange={(e) => setSForm({ ...sForm, status: e.target.value })}
                  >
                    <option value="approved">Approved (Live)</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Upload Logo (File)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-input"
                    onChange={(e) => setSellerLogoFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div>
                  <label className="form-label">OR Logo URL</label>
                  <input
                    className="form-input"
                    placeholder="https://..."
                    value={sForm.logo_url}
                    onChange={(e) => setSForm({ ...sForm, logo_url: e.target.value })}
                  />
                </div>
                <div className="form-full">
                  <label className="form-label">Brands This Seller Deals In *</label>
                  <div className="pills" style={{ marginTop: 6 }}>
                    {brands.map((b) => {
                      const active = sellerBrandIds.includes(b.id);
                      return (
                        <button
                          type="button"
                          key={b.id}
                          className={`pill ${active ? 'active' : ''}`}
                          onClick={() =>
                            setSellerBrandIds((prev) =>
                              prev.includes(b.id) ? prev.filter((x) => x !== b.id) : [...prev, b.id]
                            )
                          }
                        >
                          {active ? '✓ ' : ''}{b.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="form-full">
                  <button type="submit" className="btn btn-primary">
                    {editSellerId ? 'Update Seller' : 'Save Seller'}
                  </button>
                </div>
              </form>
            </div>

            <div className="panel table-wrap">
              <h2 style={{ fontSize: 18, marginBottom: 12 }}>All Sellers & Approvals</h2>
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Brands</th>
                    <th>Phone / GST</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sellers.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.company_name}</strong>
                        {s.email && <div style={{ fontSize: 12, color: '#64748b' }}>{s.email}</div>}
                      </td>
                      <td>{s.city}, {s.state}</td>
                      <td>
                        {(s.seller_brands || []).map((sb) => sb.brands?.name).filter(Boolean).join(', ') || '—'}
                      </td>
                      <td>
                        {s.phone}
                        {s.gst_no && <div style={{ fontSize: 12, color: '#64748b' }}>GST: {s.gst_no}</div>}
                      </td>
                      <td>
                        <span className={`badge ${s.status === 'approved' ? '' : 'badge-sub'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => startEditSeller(s)}
                          >
                            Edit
                          </button>
                          {s.status !== 'approved' ? (
                            <button
                              className="btn btn-sm"
                              onClick={() => updateSellerStatus(s.id, 'approved')}
                            >
                              Approve
                            </button>
                          ) : (
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => updateSellerStatus(s.id, 'pending')}
                            >
                              Hide
                            </button>
                          )}
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteRow('sellers', s.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* CATALOG TAB */}
        {tab === 'catalog' && (
          <div className="form-grid">
            {/* Categories */}
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3>{editCatId ? 'Edit Category' : 'Add Main Category'}</h3>
                {editCatId && (
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => { setEditCatId(null); setNewCat(''); }}
                  >
                    Cancel
                  </button>
                )}
              </div>
              <form onSubmit={saveCategory}>
                <input
                  required
                  className="form-input"
                  placeholder="e.g. Switchgears"
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                />
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
                  {editCatId ? 'Update' : 'Add'}
                </button>
              </form>
              <div style={{ marginTop: 12, fontSize: 13 }}>
                {categories.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span>• {c.name}</span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => { setEditCatId(c.id); setNewCat(c.name); }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sub-categories */}
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3>{editSubId ? 'Edit Sub-category' : 'Add Sub-category'}</h3>
                {editSubId && (
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditSubId(null);
                      setNewSub({ category_id: '', name: '', image_url: '', spec_fields: '' });
                      setSubImageFile(null);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
              <form onSubmit={saveSubcategory}>
                <select
                  required
                  className="form-select"
                  value={newSub.category_id}
                  onChange={(e) => setNewSub({ ...newSub, category_id: e.target.value })}
                >
                  <option value="">Select Main Category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input
                  required
                  className="form-input"
                  style={{ marginTop: 8 }}
                  placeholder="e.g. Servo Drive"
                  value={newSub.name}
                  onChange={(e) => setNewSub({ ...newSub, name: e.target.value })}
                />
                <label className="form-label">Upload Image File</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={(e) => setSubImageFile(e.target.files?.[0] || null)}
                />
                <label className="form-label">OR Image URL</label>
                <input
                  className="form-input"
                  placeholder="https://..."
                  value={newSub.image_url}
                  onChange={(e) => setNewSub({ ...newSub, image_url: e.target.value })}
                />
                <label className="form-label">Spec Fields (comma separated)</label>
                <input
                  className="form-input"
                  placeholder="e.g. Digital Inputs, Digital Outputs, Communication"
                  value={newSub.spec_fields}
                  onChange={(e) => setNewSub({ ...newSub, spec_fields: e.target.value })}
                />
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
                  {editSubId ? 'Update Sub-category' : 'Add Sub-category'}
                </button>
              </form>
              <div style={{ marginTop: 12, fontSize: 13 }}>
                {subcategories.map((sc) => (
                  <div key={sc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {sc.image_url && <img src={sc.image_url} alt={sc.name} style={{ height: 18, width: 18, objectFit: 'contain' }} />}
                      {sc.name} ({sc.categories?.name})
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditSubId(sc.id);
                        setSubImageFile(null);
                        setNewSub({
                          category_id: sc.category_id || '',
                          name: sc.name || '',
                          image_url: sc.image_url || '',
                          spec_fields: sc.spec_fields || '',
                        });
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3>{editBrandId ? 'Edit Brand' : 'Add Brand (with Logo)'}</h3>
                {editBrandId && (
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditBrandId(null);
                      setNewBrand({ name: '', logo_url: '' });
                      setBrandLogoFile(null);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
              <form onSubmit={saveBrand}>
                <input
                  required
                  className="form-input"
                  placeholder="e.g. Siemens"
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                />
                <label className="form-label">Upload Logo File</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={(e) => setBrandLogoFile(e.target.files?.[0] || null)}
                />
                <label className="form-label">OR Logo URL</label>
                <input
                  className="form-input"
                  placeholder="https://..."
                  value={newBrand.logo_url}
                  onChange={(e) => setNewBrand({ ...newBrand, logo_url: e.target.value })}
                />
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
                  {editBrandId ? 'Update Brand' : 'Add Brand'}
                </button>
              </form>
              <div style={{ marginTop: 12, fontSize: 13 }}>
                {brands.map((b) => (
                  <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {b.logo_url && <img src={b.logo_url} alt={b.name} style={{ height: 18, objectFit: 'contain' }} />}
                      {b.name}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditBrandId(b.id);
                        setBrandLogoFile(null);
                        setNewBrand({ name: b.name || '', logo_url: b.logo_url || '' });
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Series */}
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <h3>{editSeriesId ? 'Edit Series' : 'Add Series'}</h3>
                {editSeriesId && (
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditSeriesId(null);
                      setNewSeries({ brand_id: '', subcategory_id: '', name: '' });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
              <form onSubmit={saveSeries}>
                <select
                  required
                  className="form-select"
                  value={newSeries.brand_id}
                  onChange={(e) => setNewSeries({ ...newSeries, brand_id: e.target.value })}
                >
                  <option value="">Select Brand</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                <select
                  className="form-select"
                  style={{ marginTop: 8 }}
                  value={newSeries.subcategory_id}
                  onChange={(e) => setNewSeries({ ...newSeries, subcategory_id: e.target.value })}
                >
                  <option value="">Select Sub-category (optional)</option>
                  {subcategories.map((sc) => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
                </select>
                <input
                  required
                  className="form-input"
                  style={{ marginTop: 8 }}
                  placeholder="e.g. VFD-EL, Altivar ATV320"
                  value={newSeries.name}
                  onChange={(e) => setNewSeries({ ...newSeries, name: e.target.value })}
                />
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
                  {editSeriesId ? 'Update Series' : 'Add Series'}
                </button>
              </form>
              <div style={{ marginTop: 12, fontSize: 13 }}>
                {seriesList.map((s) => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span>• {s.brands?.name} — {s.name}</span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditSeriesId(s.id);
                        setNewSeries({
                          brand_id: s.brand_id || '',
                          subcategory_id: s.subcategory_id || '',
                          name: s.name || '',
                        });
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {tab === 'enquiries' && (
          <div className="panel table-wrap">
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>Buyer Enquiries</h2>
            <table>
              <thead>
                <tr>
                  <th>Buyer</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Product</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((eq) => (
                  <tr key={eq.id}>
                    <td><strong>{eq.buyer_name}</strong></td>
                    <td>{eq.buyer_phone}</td>
                    <td>{eq.buyer_city}</td>
                    <td>{eq.products?.model_no || '—'}</td>
                    <td style={{ whiteSpace: 'pre-line', maxWidth: 320 }}>{eq.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* SITE SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="panel" style={{ maxWidth: 640 }}>
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>Site Settings</h2>
            <form onSubmit={saveSettings} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div>
                <label className="form-label">WhatsApp Number (country code ke saath, bina +)</label>
                <input
                  required
                  className="form-input"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Contact Email</label>
                <input
                  required
                  type="email"
                  className="form-input"
                  value={settings.contact_email}
                  onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Homepage Hero Title</label>
                <input
                  required
                  className="form-input"
                  value={settings.hero_title}
                  onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Homepage Hero Subtitle</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  value={settings.hero_subtitle}
                  onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary">Save Settings</button>
              </div>
            </form>
          </div>
        )}
      </main>
    </>
  );
}
