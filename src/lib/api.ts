// Optional Payload CMS REST client. When PUBLIC_API_URL is set (e.g.
// https://your-app.up.railway.app/api) these helpers can replace the bundled
// seed data. The frontend ships working against the local seed by default so it
// runs with zero backend setup; swap the calls in the pages when your Payload
// instance is live.
const BASE = import.meta.env.PUBLIC_API_URL?.replace(/\/$/, '') || '';

export const apiEnabled = Boolean(BASE);

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

// Payload returns { docs: [...], totalDocs, ... } for collection reads.
export const fetchTools = () => get<{ docs: unknown[] }>('/tools?limit=500&depth=1');
export const fetchCategories = () => get<{ docs: unknown[] }>('/categories?limit=100');
export const fetchToolBySlug = (slug: string) =>
  get<{ docs: unknown[] }>(`/tools?where[slug][equals]=${encodeURIComponent(slug)}&depth=1`);

export async function submitTool(payload: Record<string, unknown>) {
  const res = await fetch(`${BASE}/submissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Submit failed: ${res.status}`);
  return res.json();
}
