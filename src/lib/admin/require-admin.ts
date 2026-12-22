import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function isAdmin(): Promise<boolean> {
  const client = await createServerSupabaseClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return false;
  const { data: profile } = await client.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return profile?.role === 'admin';
}
