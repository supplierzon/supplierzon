'use client';

import { useState } from 'react';
import { getSupabase, slugify } from '../lib/supabase';

const SAMPLE_HEADERS =
  'category,subcategory,brand,series,model_no,power_kw,voltage,phase,price_min,price_max,description,details';
const SAMPLE_ROW =
  'Drives,VFD,Delta,VFD-EL,VFD015EL43A,1.5 kW,415V,3 Phase,12500,15000,Compact AC motor drive,Output Current: 4.2A | IP20';

function parseRowsWithQuotes(rawText, delimiter) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < rawText.length; i++) {
    const ch = rawText[i];
    const next = rawText[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function normalizeHeader(h) {
  const clean = (h || '').trim().toLowerCase().replace(/\s+/g, '_');
  const aliases = {
    model: 'model_no',
    model_number: 'model_no',
    part_no: 'model_no',
    part_number: 'model_no',
    power: 'power_kw',
    specifications: 'details',
    specification: 'details',
    specs_text: 'details',
    sub_category: 'subcategory',
    sub_cat: 'subcategory',
    min_price: 'price_min',
    max_price: 'price_max',
    image: 'image_url',
  };
  return aliases[clean] || clean;
}

function parseTableText(rawText) {
  const trimmed = (rawText || '').trim();
  if (!trimmed) return [];

  const firstLine = trimmed.split(/\r?\n/)[0] || '';
  const delimiter = firstLine.includes('\t') ? '\t' : ',';
  const allRows = parseRowsWithQuotes(trimmed, delimiter);

  if (allRows.length < 2) return [];

  const headers = allRows[0].map(normalizeHeader);

  return allRows.slice(1).map((values) => {
    const obj = {};
    headers.forEach((h, idx) => {
      if (!h) return; // ignore trailing empty commas
      obj[h] = values[idx] !== undefined ? values[idx].replace(/\s*\n\s*/g, ' ').trim() : '';
    });
    return obj;
  });
}

const STANDARD_COLS = new Set([
  'category',
  'subcategory',
  'brand',
  'series',
  'model_no',
  'slug',
  'power_kw',
  'voltage',
  'phase',
  'price_min',
  'price_max',
  'image_url',
  'description',
  'details',
  'seo_title',
  'seo_description',
]);

export default function BulkProductImport({
  categories,
  subcategories,
  brands,
  seriesList,
  onDone,
}) {
  const [pasteText, setPasteText] = useState('');
  const [importing, setImporting] = useState(false);
  const [resultMsg, setResultMsg] = useState({ type: '', text: '' });

  const findIdByName = (list, name) => {
    if (!name) return null;
    const target = name.trim().toLowerCase();
    const match = list.find((item) => (item.name || '').trim().toLowerCase() === target);
    return match ? match.id : null;
  };

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setPasteText(text);
    setResultMsg({ type: 'ok', text: `File "${file.name}" loaded. Click "Import as Draft" below.` });
    e.target.value = '';
  }

  async function runImport() {
    setResultMsg({ type: '', text: '' });
    const rows = parseTableText(pasteText);
    if (rows.length === 0) {
      setResultMsg({
        type: 'err',
        text: 'Header row + kam se kam 1 product row zaroori hai.',
      });
      return;
    }

    const payloads = [];
    const skipped = [];

    rows.forEach((row, idx) => {
      const modelNo = (row.model_no || '').trim();
      if (!modelNo) {
        skipped.push(`Row ${idx + 2} (missing model)`);
        return;
      }

      const brandId = findIdByName(brands, row.brand);
      let catId = findIdByName(categories, row.category);
      let subId = findIdByName(subcategories, row.subcategory);

      // If user puts subcategory name (e.g. "VFD") inside "Category" column
      if (!subId && row.category) {
        const matchedSub = subcategories.find(
          (sc) => (sc.name || '').trim().toLowerCase() === row.category.trim().toLowerCase()
        );
        if (matchedSub) {
          subId = matchedSub.id;
          if (!catId && matchedSub.category_id) catId = matchedSub.category_id;
        }
      }

      const matchedSeries = seriesList.find(
        (s) =>
          (s.name || '').trim().toLowerCase() === (row.series || '').trim().toLowerCase() &&
          (!brandId || String(s.brand_id) === String(brandId))
      );

      // Any extra column (like Product Name) goes into specs JSONB
      const specs = {};
      Object.entries(row).forEach(([k, v]) => {
        if (!STANDARD_COLS.has(k) && v && String(v).trim() !== '') {
          specs[k.replace(/_/g, ' ')] = String(v).trim();
        }
      });

      const autoSlug =
        (row.slug || '').trim() || slugify(`${row.brand || ''} ${modelNo}`);

      const minVal =
        row.price_min !== undefined && row.price_min !== '' && !isNaN(Number(row.price_min))
          ? Number(row.price_min)
          : null;
      const maxVal =
        row.price_max !== undefined && row.price_max !== '' && !isNaN(Number(row.price_max))
          ? Number(row.price_max)
          : null;

      payloads.push({
        category_id: catId,
        subcategory_id: subId,
        brand_id: brandId,
        series_id: matchedSeries?.id || null,
        series: matchedSeries?.name || (row.series || '').trim() || null,
        model_no: modelNo,
        slug: autoSlug,
        power_kw: (row.power_kw || '').trim() || null,
        voltage: (row.voltage || '').trim() || null,
        phase: (row.phase || '').trim() || null,
        price_min: minVal,
        price_max: maxVal,
        image_url: (row.image_url || '').trim() || null,
        description: (row.description || '').trim() || null,
        details: (row.details || '').trim() || null,
        seo_title: (row.seo_title || '').trim() || null,
        seo_description: (row.seo_description || '').trim() || null,
        specs,
        status: 'draft',
      });
    });

    if (payloads.length === 0) {
      setResultMsg({ type: 'err', text: 'Koi valid product row nahi mili.' });
      return;
    }

    setImporting(true);
    try {
      const supabase = getSupabase();
      const { error } = await supabase
  .from('products')
  .upsert(payloads, { onConflict: 'slug', ignoreDuplicates: true });
      if (error) {
        setResultMsg({ type: 'err', text: `Import failed: ${error.message}` });
      } else {
        setResultMsg({
          type: 'ok',
          text: `${payloads.length} products Draft status mein import ho gaye.${
            skipped.length ? ` Skipped: ${skipped.join(', ')}` : ''
          }`,
        });
        setPasteText('');
        if (onDone) onDone();
      }
    } catch (err) {
      setResultMsg({ type: 'err', text: err.message || 'Import error.' });
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="panel" style={{ marginBottom: 18 }}>
      <h2 style={{ fontSize: 18, marginBottom: 6 }}>
        Bulk Import Products (CSV Upload / Copy-Paste)
      </h2>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 10 }}>
        Saare imported products automatically <strong>Draft</strong> status mein save honge. Image aur SEO edit karke <strong>Approve</strong> dabane par hi live honge. Extra columns automatically <strong>specs</strong> mein save ho jaate hain.
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
          Upload CSV File
          <input
            type="file"
            accept=".csv,.txt"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
        </label>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setPasteText(`${SAMPLE_HEADERS}\n${SAMPLE_ROW}`)}
        >
          Load Sample Format
        </button>
      </div>

      <textarea
        rows={6}
        className="form-textarea"
        placeholder="Excel ya Google Sheets se header row + data rows copy karke yahan paste karein..."
        value={pasteText}
        onChange={(e) => setPasteText(e.target.value)}
        style={{ fontFamily: 'monospace', fontSize: 12 }}
      />

      <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={importing || !pasteText.trim()}
          onClick={runImport}
        >
          {importing ? 'Importing...' : 'Import as Draft'}
        </button>
      </div>

      {resultMsg.text && (
        <div
          className={resultMsg.type === 'ok' ? 'status-ok' : 'status-err'}
          style={{ marginTop: 10 }}
        >
          {resultMsg.text}
        </div>
      )}
    </div>
  );
}
