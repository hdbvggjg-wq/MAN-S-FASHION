import type { CategoryOption, Product, StudioPlateVariant } from '../types/store';

export const GOOGLE_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/1sGMUWKW4UpDDqR7q0qjarADLMATloC4jS_g-AMLqgCw/gviz/tq?tqx=out:csv';

export interface CatalogFetchResult {
  products: Product[];
  source: 'sheet' | 'fallback';
}

/**
 * RFC-4180 compliant CSV parser handling quoted values, escaped quotes,
 * commas inside fields, CRLF/LF newlines, and blank trailing rows.
 */
function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function toEnglishDigits(input: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return input.replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

function parsePrice(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = toEnglishDigits(raw).replace(/[৳$,\s]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null;
}

function parseBoolean(raw: string | undefined): boolean {
  if (!raw || !raw.trim()) return true;
  const normalized = raw.trim().toLowerCase();
  if (
    normalized === 'false' ||
    normalized === '0' ||
    normalized === 'no' ||
    normalized === 'n' ||
    normalized === 'out of stock' ||
    normalized === 'sold out'
  ) {
    return false;
  }
  return true;
}

export function slugifyCategory(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'other';
}

function pickPlateVariant(categorySlug: string, index: number): StudioPlateVariant {
  if (categorySlug.includes('panjabi')) return 'panjabi_navy';
  if (categorySlug.includes('jacket') || categorySlug.includes('outer')) {
    return index % 2 === 0 ? 'overcoat' : 'varsity';
  }
  if (categorySlug.includes('denim') || categorySlug.includes('chino') || categorySlug.includes('pant')) {
    return index % 2 === 0 ? 'cargo' : 'tapered_denim';
  }
  if (categorySlug.includes('formal')) return 'oxford_shirt';
  if (categorySlug.includes('shirt') || categorySlug.includes('casual')) return 'overshirt';
  if (categorySlug.includes('accessor') || categorySlug.includes('watch') || categorySlug.includes('wallet')) {
    return 'signet_wallet';
  }
  const fallbackPool: StudioPlateVariant[] = [
    'overcoat',
    'overshirt',
    'cargo',
    'oxford_shirt',
    'panjabi_navy',
    'signet_wallet',
  ];
  return fallbackPool[index % fallbackPool.length];
}

/**
 * Speeds up external product image URLs added via Google Sheets (Google Drive
 * share links, Unsplash, Cloudinary) by serving resized, modern-format images.
 */
export function optimizeImageUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  if (!url || url.startsWith('/')) return url;

  // Google Drive share links -> fast Google CDN thumbnail
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}=w800`;
  }
  const driveIdMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*id=([a-zA-Z0-9_-]+)/i);
  if (driveIdMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveIdMatch[1]}=w800`;
  }

  // Unsplash images -> compact auto-format WebP/AVIF at 800px
  if (url.includes('images.unsplash.com') && !url.includes('w=')) {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}w=800&q=75&auto=format`;
  }

  // Cloudinary images -> auto quality/format & width cap
  if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !url.includes('/upload/f_auto')) {
    return url.replace('/upload/', '/upload/f_auto,q_auto,w_800/');
  }

  return url;
}

function mapCsvToProducts(rows: string[][]): Product[] {
  if (rows.length < 2) return [];

  const headerRow = rows[0].map((h) => h.trim().toLowerCase().replace(/[\s_-]+/g, ''));
  const colIndex = (candidates: string[]) =>
    headerRow.findIndex((header) => candidates.includes(header));

  const idxId = colIndex(['id', 'sku', 'code', 'আইডি', 'কোড']);
  const idxName = colIndex(['name', 'title', 'product', 'productname', 'নাম', 'পণ্য']);
  const idxCategory = colIndex(['category', 'cat', 'type', 'ক্যাটাগরি', 'ধরন']);
  const idxPrice = colIndex(['price', 'saleprice', 'currentprice', 'দাম', 'মূল্য']);
  const idxOldPrice = colIndex(['oldprice', 'regularprice', 'compareatprice', 'mrp', 'originalprice', 'আগেরদাম']);
  const idxSizes = colIndex(['sizes', 'size', 'সাইজ']);
  const idxFabric = colIndex(['fabric', 'material', 'details', 'description', 'কাপড়', 'বিবরণ']);
  const idxImage = colIndex(['imageurl', 'image', 'photo', 'img', 'ছবি']);
  const idxBadge = colIndex(['badge', 'tag', 'label', 'ব্যাজ']);
  const idxInStock = colIndex(['instock', 'stock', 'available', 'availability', 'স্টক']);

  const parsed: Product[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const name = idxName >= 0 ? (r[idxName] ?? '').trim() : '';
    const price = idxPrice >= 0 ? parsePrice(r[idxPrice]) : null;

    if (!name || price === null || price <= 0) {
      continue;
    }

    const rawCategory = (idxCategory >= 0 ? r[idxCategory] : '')?.trim() || 'Collection';
    const categorySlug = slugifyCategory(rawCategory);
    const rawOldPrice = idxOldPrice >= 0 ? parsePrice(r[idxOldPrice]) : null;
    const oldPrice = rawOldPrice !== null && rawOldPrice > price ? rawOldPrice : undefined;

    const rawSizes = idxSizes >= 0 ? (r[idxSizes] ?? '').trim() : '';
    const sizes = rawSizes
      ? rawSizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : ['M', 'L', 'XL', 'XXL'];

    const fabric = (idxFabric >= 0 ? (r[idxFabric] ?? '').trim() : '') || '১০০% সুতি কাপড়';
    const rawImg = (idxImage >= 0 ? (r[idxImage] ?? '').trim() : '');
    const safeImage =
      rawImg && (rawImg.startsWith('https://') || rawImg.startsWith('http://') || rawImg.startsWith('/'))
        ? optimizeImageUrl(rawImg)
        : undefined;

    const badge = idxBadge >= 0 ? (r[idxBadge] ?? '').trim() || undefined : undefined;
    const inStock = idxInStock >= 0 ? parseBoolean(r[idxInStock]) : true;
    const id = (idxId >= 0 ? (r[idxId] ?? '').trim() : '') || `sheet-item-${i}`;

    parsed.push({
      id,
      name,
      category: categorySlug,
      categoryLabel: rawCategory,
      fitTag: fabric.includes('•') ? fabric : `${rawCategory} • ${fabric}`,
      price,
      oldPrice,
      badge,
      inStock,
      rating: 4.8,
      reviewsCount: 24 + ((i * 13) % 85),
      sizes,
      fabric,
      fit: 'টেইলর্ড ফিট',
      colorway: 'স্ট্যান্ডার্ড সংস্করণ',
      description: `${name} — ${fabric} দিয়ে তৈরি। সারা দেশে ক্যাশ অন ডেলিভারিতে পাওয়া যাবে।`,
      image: safeImage,
      plateVariant: pickPlateVariant(categorySlug, i),
      featured: i <= 4,
      isNewArrival: Boolean(badge && /new|drop|hot|নতুন|হট/i.test(badge)) || i <= 4,
    });
  }

  return parsed;
}

export function buildCategories(products: Product[]): CategoryOption[] {
  const seen = new Map<string, string>();
  for (const product of products) {
    if (!seen.has(product.category)) {
      seen.set(product.category, product.categoryLabel);
    }
  }
  return [
    { id: 'all', label: 'সবগুলো' },
    ...Array.from(seen.entries()).map(([id, label]) => ({ id, label })),
  ];
}

export function getDiscountPercent(price: number, oldPrice?: number): number | null {
  if (typeof oldPrice !== 'number' || !Number.isFinite(oldPrice) || oldPrice <= price) {
    return null;
  }
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return pct > 0 ? pct : null;
}

export async function fetchLiveCatalog(signal?: AbortSignal): Promise<CatalogFetchResult> {
  try {
    const response = await fetch(GOOGLE_SHEET_CSV_URL, {
      cache: 'no-store',
      signal,
    });
    if (!response.ok) {
      throw new Error(`Sheet responded with HTTP ${response.status}`);
    }
    const csvText = await response.text();
    const rows = parseCsvRows(csvText);
    const liveProducts = mapCsvToProducts(rows);

    if (liveProducts.length === 0) {
      return { products: [], source: 'sheet' };
    }
    return { products: liveProducts, source: 'sheet' };
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    return { products: [], source: 'fallback' };
  }
}
