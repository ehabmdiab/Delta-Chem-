'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { sitePath } from '@/lib/base-path';

export default function AdminLogin() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const { error: authError } = await createClient().auth.signInWithPassword({
      email: String(form.get('email') || ''), password: String(form.get('password') || ''),
    });
    if (authError) { setError(authError.message); setBusy(false); return; }
    window.location.assign(sitePath(process.env.NEXT_PUBLIC_STATIC_SITE === 'true' ? '/content-manager/' : '/admin/'));
  }
  return <main className="min-h-screen bg-slate-950 p-8 text-white flex items-center justify-center">
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-slate-900 p-8">
      <h1 className="text-2xl font-bold">DELTACHEM Admin</h1>
      <label className="block">Email<input name="email" type="email" required className="mt-1 w-full rounded bg-white p-2 text-slate-900" /></label>
      <label className="block">Password<input name="password" type="password" required className="mt-1 w-full rounded bg-white p-2 text-slate-900" /></label>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      <button disabled={busy} className="rounded bg-teal-600 px-4 py-2 disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  </main>;
}
