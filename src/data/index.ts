import seed from './tools.json';
import { apiEnabled, fetchTools, fetchCategories } from '../lib/api';

export interface Tool {
  id: number | string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  domain: string;
  logo: string;
  website: string;
  desc: string;
  longDesc: string;
  rating: string;
  reviews: string;
  pricing: 'Free' | 'Freemium' | 'Free trial' | 'Paid';
  pricingColor: string;
  featured: boolean;
  color: string;
  monogram: string;
  features: string[];
  heroBg: string;
}

export interface Category {
  id: number | string;
  name: string;
  slug: string;
  count: number;
}

export interface Dataset {
  tools: Tool[];
  categories: Category[];
}

const PRICING_COLOR: Record<string, string> = {
  Free: '#22c55e',
  Freemium: '#3b82f6',
  'Free trial': '#f59e0b',
  Paid: '#a855f7',
};

const seedData = seed as Dataset;

// ---------- normalization (Payload doc -> Tool/Category) ----------
function toArray(features: unknown): string[] {
  if (!Array.isArray(features)) return [];
  return features
    .map((f) => (typeof f === 'string' ? f : (f as { feature?: string })?.feature))
    .filter((f): f is string => Boolean(f));
}

function normalizeTool(doc: any): Tool {
  const domain: string = doc.domain || '';
  const color: string = doc.color || '#6366f1';
  const cat = doc.category;
  const categoryName = typeof cat === 'object' && cat ? cat.name : doc.categoryName || '';
  const categorySlug = typeof cat === 'object' && cat ? cat.slug : doc.categorySlug || '';
  const reviews =
    typeof doc.reviews === 'number' ? doc.reviews.toLocaleString() : String(doc.reviews ?? '');
  return {
    id: doc.id,
    name: doc.name,
    slug: doc.slug,
    category: categoryName,
    categorySlug,
    domain,
    logo: doc.logo || `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
    website: doc.website || (domain ? `https://${domain}` : '#'),
    desc: doc.desc || '',
    longDesc: doc.longDesc || doc.desc || '',
    rating: String(doc.rating ?? ''),
    reviews,
    pricing: doc.pricing || 'Freemium',
    pricingColor: doc.pricingColor || PRICING_COLOR[doc.pricing] || '#3b82f6',
    featured: Boolean(doc.featured),
    color,
    monogram:
      doc.monogram || (doc.name || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase(),
    features: toArray(doc.features),
    heroBg: doc.heroBg || `linear-gradient(135deg, ${color}, ${color})`,
  };
}

function normalizeCategory(doc: any): Category {
  return { id: doc.id, name: doc.name, slug: doc.slug, count: doc.count ?? 0 };
}

// ---------- loader (memoized per build) ----------
let cache: Dataset | null = null;

export async function getData(): Promise<Dataset> {
  if (cache) return cache;

  if (apiEnabled) {
    try {
      const [t, c] = await Promise.all([fetchTools(), fetchCategories()]);
      const tools = (t.docs as any[]).map(normalizeTool);
      let categories = (c.docs as any[]).map(normalizeCategory);
      if (tools.length) {
        // Backfill category counts if the CMS didn't provide them.
        if (categories.every((cat) => !cat.count)) {
          const counts: Record<string, number> = {};
          tools.forEach((tool) => {
            counts[tool.categorySlug] = (counts[tool.categorySlug] || 0) + 1;
          });
          categories = categories.map((cat) => ({ ...cat, count: counts[cat.slug] || 0 }));
        }
        cache = { tools, categories };
        return cache;
      }
      console.warn('[data] API returned no tools; falling back to seed data.');
    } catch (err) {
      console.warn('[data] API fetch failed; falling back to seed data:', (err as Error).message);
    }
  }

  cache = seedData;
  return cache;
}

// ---------- pure helpers (operate on a loaded dataset) ----------
export const featuredTools = (data: Dataset, limit = 8): Tool[] =>
  data.tools.filter((t) => t.featured).slice(0, limit);

export const topCategories = (data: Dataset, limit = 16): Category[] =>
  [...data.categories].sort((a, b) => b.count - a.count).slice(0, limit);

export const toolBySlug = (data: Dataset, slug: string): Tool | undefined =>
  data.tools.find((t) => t.slug === slug);

export const categoryBySlug = (data: Dataset, slug: string): Category | undefined =>
  data.categories.find((c) => c.slug === slug);

export const toolsInCategory = (data: Dataset, slug: string): Tool[] =>
  data.tools.filter((t) => t.categorySlug === slug);

export const relatedTools = (data: Dataset, tool: Tool, limit = 3): Tool[] =>
  data.tools.filter((t) => t.categorySlug === tool.categorySlug && t.id !== tool.id).slice(0, limit);
