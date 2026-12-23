'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { sitePath } from '@/lib/base-path';

type Row = Record<string, unknown> & { id: string };
type Table = 'products' | 'categories' | 'suppliers' | 'articles' | 'pages' | 'site_settings';
type Field = { key: string; label: string; required?: boolean; kind?: 'long' | 'boolean' | 'number' | 'json' | 'category' | 'supplier' };
const tables: Record<Table, { title: string; fields: Field[] }> = {
  products: { title: 'Products', fields: [
    { key: 'name', label: 'Name (English)', required: true }, { key: 'name_ar', label: 'Name (Arabic)' },
    { key: 'slug', label: 'URL slug', required: true }, { key: 'category_id', label: 'Category', kind: 'category' },
    { key: 'supplier_id', label: 'Supplier', kind: 'supplier' }, { key: 'description', label: 'Description (English)', kind: 'long' },
    { key: 'description_ar', label: 'Description (Arabic)', kind: 'long' }, { key: 'application', label: 'Application', kind: 'long' },
    { key: 'industry', label: 'Industry' }, { key: 'cas_number', label: 'CAS number' }, { key: 'grade_spec', label: 'Grade' },
    { key: 'pharmacopoeia_standards', label: 'Pharmacopoeia standards' }, { key: 'packaging', label: 'Packaging' },
    { key: 'availability_status', label: 'Availability' }, { key: 'technical_info', label: 'Technical information', kind: 'long' },
    { key: 'documents', label: 'Documents (JSON)', kind: 'json' }, { key: 'image_url', label: 'Image URL' },
    { key: 'is_featured', label: 'Featured', kind: 'boolean' }, { key: 'is_published', label: 'Published', kind: 'boolean' },
    { key: 'seo_title', label: 'SEO title' }, { key: 'seo_description', label: 'SEO description', kind: 'long' },
  ] },
  categories: { title: 'Categories', fields: [
    { key: 'name', label: 'Name (English)', required: true }, { key: 'name_ar', label: 'Name (Arabic)' },
    { key: 'slug', label: 'URL slug', required: true }, { key: 'description', label: 'Description (English)', kind: 'long' },
    { key: 'description_ar', label: 'Description (Arabic)', kind: 'long' }, { key: 'sort_order', label: 'Sort order', kind: 'number' },
    { key: 'is_published', label: 'Published', kind: 'boolean' },
  ] },
  suppliers: { title: 'Suppliers', fields: [
    { key: 'name', label: 'Name (English)', required: true }, { key: 'name_ar', label: 'Name (Arabic)' },
    { key: 'description', label: 'Description (English)', kind: 'long' }, { key: 'description_ar', label: 'Description (Arabic)', kind: 'long' },
    { key: 'country', label: 'Country' }, { key: 'logo_url', label: 'Logo URL' }, { key: 'website_url', label: 'Website URL' },
    { key: 'partnership_type', label: 'Partnership type' }, { key: 'is_published', label: 'Published', kind: 'boolean' },
  ] },
  articles: { title: 'Articles', fields: [
    { key: 'title', label: 'Title (English)', required: true }, { key: 'title_ar', label: 'Title (Arabic)' },
    { key: 'slug', label: 'URL slug', required: true }, { key: 'excerpt', label: 'Excerpt (English)', kind: 'long' },
    { key: 'excerpt_ar', label: 'Excerpt (Arabic)', kind: 'long' }, { key: 'body', label: 'Body (English)', kind: 'long', required: true },
    { key: 'body_ar', label: 'Body (Arabic)', kind: 'long' }, { key: 'featured_image', label: 'Image URL' },
    { key: 'author', label: 'Author' }, { key: 'category', label: 'Category' },
    { key: 'is_published', label: 'Published', kind: 'boolean' }, { key: 'seo_title', label: 'SEO title' },
    { key: 'seo_description', label: 'SEO description', kind: 'long' },
  ] },
  pages: { title: 'Pages', fields: [
    { key: 'slug', label: 'URL slug', required: true }, { key: 'title', label: 'Title (English)', required: true },
    { key: 'title_ar', label: 'Title (Arabic)' }, { key: 'content', label: 'Content (JSON)', kind: 'json', required: true },
    { key: 'content_ar', label: 'Arabic content (JSON)', kind: 'json' },
    { key: 'is_published', label: 'Published', kind: 'boolean' }, { key: 'seo_title', label: 'SEO title' },
    { key: 'seo_description', label: 'SEO description', kind: 'long' },
  ] },
  site_settings: { title: 'Site settings', fields: [
    { key: 'key', label: 'Key', required: true }, { key: 'value', label: 'Value (JSON)', kind: 'json', required: true },
  ] },
};

function initial(table: Table): Row {
  const row: Row = { id: crypto.randomUUID() };
  for (const field of tables[table].fields) {
    row[field.key] = field.kind === 'boolean' ? true : field.kind === 'number' ? 0 :
      field.kind === 'json' ? (field.key === 'documents' ? [] : {}) : '';
  }
  return row;
}

function display(row: Row, table: Table): string {
  return String(row.name || row.title || row.key || row.slug || row.id) +
    (table !== 'site_settings' && row.is_published === false ? ' · Draft' : '');
}

export default function AdminStaticClient() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [table, setTable] = useState<Table>('products');
  const [rows, setRows] = useState<Row[]>([]);
  const [categories, setCategories] = useState<Row[]>([]);
  const [suppliers, setSuppliers] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async (selected: Table) => {
    const client = createClient();
    const [{ data, error: readError }, { data: cats }, { data: sups }] = await Promise.all([
      client.from(selected).select('*').order('id').limit(1000),
      client.from('categories').select('id,name').limit(1000),
      client.from('suppliers').select('id,name').limit(1000),
    ]);
    if (readError) setError(readError.message);
    else { setError(''); setRows((data || []) as Row[]); }
    setCategories((cats || []) as Row[]);
    setSuppliers((sups || []) as Row[]);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const client = createClient();
      const { data: userData } = await client.auth.getUser();
      if (!userData.user) { window.location.replace(sitePath('/admin-login/')); return; }
      const { data: profile, error: profileError } = await client.from('profiles').select('role').eq('id', userData.user.id).single();
      if (!active) return;
      if (profileError || profile?.role !== 'admin') {
        setError('This account does not have administrator access.');
        setChecking(false);
        return;
      }
      setAuthorized(true); setChecking(false);
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authorized) return;
    const timer = setTimeout(() => { void load(table); }, 0);
    return () => clearTimeout(timer);
  }, [authorized, table, load]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true); setError(''); setNotice('');
    const data = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = {};
    try {
      for (const field of tables[table].fields) {
        const raw = data.get(field.key);
        if (field.kind === 'boolean') payload[field.key] = raw === 'on';
        else if (field.kind === 'number') payload[field.key] = Number(raw || 0);
        else if (field.kind === 'json') payload[field.key] = JSON.parse(String(raw || (field.key === 'documents' ? '[]' : '{}')));
        else payload[field.key] = raw === '' && (field.kind === 'category' || field.kind === 'supplier') ? null : String(raw || '');
      }
      const client = createClient();
      const result = creating
        ? await client.from(table).insert({ id: editing.id, ...payload }).select().single()
        : await client.from(table).update(payload).eq('id', editing.id).select().single();
      if (result.error) throw result.error;
      setEditing(null); setCreating(false); setNotice('Saved successfully.');
      await load(table);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save.');
    } finally { setBusy(false); }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete ${display(row, table)}?`)) return;
    setBusy(true); setError(''); setNotice('');
    const { error: deleteError } = await createClient().from(table).delete().eq('id', row.id).select('id').single();
    if (deleteError) setError(deleteError.message);
    else { setNotice('Deleted successfully.'); await load(table); }
    setBusy(false);
  }

  if (checking) return <main className="min-h-screen bg-slate-950 p-8 text-white">Checking administrator access…</main>;
  if (!authorized) return <main className="min-h-screen bg-slate-950 p-8 text-white"><p role="alert">{error}</p><Link href="/admin-login/" className="text-teal-300">Sign in</Link></main>;

  return <main className="min-h-screen bg-slate-950 p-6 text-slate-100 lg:p-10">
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-5">
        <div><h1 className="text-2xl font-bold">DELTACHEM Admin</h1><p className="text-sm text-slate-400">Content management</p></div>
        <div className="flex gap-4 text-sm"><Link href="/" className="text-teal-300">View site</Link><button onClick={async () => { await createClient().auth.signOut(); window.location.assign(sitePath('/admin-login/')); }} className="text-rose-300">Sign out</button></div>
      </header>
      <nav className="flex flex-wrap gap-2" aria-label="Content sections">
        {(Object.keys(tables) as Table[]).map((item) => <button key={item} onClick={() => { setTable(item); setEditing(null); setNotice(''); setSearch(''); }} className={`rounded-lg px-4 py-2 text-sm ${table === item ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{tables[item].title}</button>)}
      </nav>
      {error && <p role="alert" className="rounded-lg border border-rose-700 bg-rose-950 p-3 text-rose-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-teal-700 bg-teal-950 p-3 text-teal-200">{notice}</p>}
      {editing ? <form onSubmit={save} className="space-y-5 rounded-xl border border-slate-700 bg-slate-900 p-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{creating ? 'Create' : 'Edit'} {tables[table].title}</h2><button type="button" onClick={() => setEditing(null)} className="text-slate-300">Cancel</button></div>
        <div className="grid gap-5 md:grid-cols-2">{tables[table].fields.map((field) => <label key={field.key} className={`block text-sm ${field.kind === 'long' || field.kind === 'json' ? 'md:col-span-2' : ''}`}>
          <span className="mb-1 block font-medium text-slate-200">{field.label}{field.required ? ' *' : ''}</span>
          {field.kind === 'boolean' ? <input type="checkbox" name={field.key} defaultChecked={Boolean(editing[field.key])} className="h-5 w-5" />
            : field.kind === 'category' || field.kind === 'supplier' ? <select name={field.key} defaultValue={String(editing[field.key] || '')} className="w-full rounded border border-slate-600 bg-slate-800 p-2"><option value="">None</option>{(field.kind === 'category' ? categories : suppliers).map((choice) => <option value={choice.id} key={choice.id}>{String(choice.name)}</option>)}</select>
            : field.kind === 'long' || field.kind === 'json' ? <textarea name={field.key} required={field.required} rows={field.kind === 'json' ? 8 : 5} defaultValue={field.kind === 'json' ? JSON.stringify(editing[field.key] ?? (field.key === 'documents' ? [] : {}), null, 2) : String(editing[field.key] ?? '')} dir={field.key.endsWith('_ar') ? 'rtl' : 'auto'} className="w-full rounded border border-slate-600 bg-slate-800 p-2" />
            : <input name={field.key} type={field.kind === 'number' ? 'number' : 'text'} required={field.required} defaultValue={String(editing[field.key] ?? '')} dir={field.key.endsWith('_ar') ? 'rtl' : 'auto'} className="w-full rounded border border-slate-600 bg-slate-800 p-2" />}
        </label>)}</div>
        <button disabled={busy} className="rounded-lg bg-teal-600 px-5 py-2 font-semibold disabled:opacity-50">{busy ? 'Saving…' : 'Save'}</button>
      </form> : <section className="space-y-4">
        <div className="flex flex-wrap justify-between gap-3"><h2 className="text-xl font-semibold">{tables[table].title} ({rows.length})</h2><div className="flex gap-2"><input aria-label="Search entries" placeholder="Search" value={search} onChange={(event) => setSearch(event.target.value)} className="rounded border border-slate-600 bg-slate-800 px-3 py-2 text-sm"/><button onClick={() => { setEditing(initial(table)); setCreating(true); }} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold">Add new</button></div></div>
        <div className="divide-y divide-slate-700 overflow-hidden rounded-xl border border-slate-700 bg-slate-900">{rows.filter((row) => display(row, table).toLowerCase().includes(search.toLowerCase())).map((row) => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-medium">{display(row, table)}</p><p className="text-xs text-slate-500">{String(row.slug || row.id)}</p></div><div className="flex gap-4 text-sm"><button onClick={() => { setEditing(row); setCreating(false); }} className="text-teal-300">Edit</button><button disabled={busy} onClick={() => void remove(row)} className="text-rose-300 disabled:opacity-50">Delete</button></div></div>)}</div>
      </section>}
    </div>
  </main>;
}
