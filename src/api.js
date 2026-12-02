import { supabase } from './supabaseClient.js';

const NOT_CONNECTED = 'Supabase is not connected. Add your URL and key to the .env file and restart.';
const GONE = 'This record no longer exists. The list has been refreshed.';

function friendly(error) {
  if (!error) return null;
  if (error.code === '23505') return 'A user with this email already exists.';
  if (error.code === '23503') return 'The user for this paper no longer exists. The list has been refreshed.';
  if (error.message && /failed to fetch|network/i.test(error.message)) {
    return 'Network problem. Check your internet connection and try again.';
  }
  return error.message || 'Something went wrong. Please try again.';
}

async function run(fn) {
  if (!supabase) return { data: null, error: NOT_CONNECTED };
  try {
    const { data, error } = await fn(supabase);
    return { data, error: friendly(error) };
  } catch (e) {
    return { data: null, error: friendly(e) || 'Something went wrong. Please try again.' };
  }
}

export async function fetchUsers() {
  const res = await run((s) =>
    s.from('researchers').select('*, papers(*)').order('created_at', { ascending: true })
  );
  if (res.error) return res;
  const users = (res.data || []).map((u) => ({
    ...u,
    papers: [...(u.papers || [])].sort((a, b) => (a.created_at > b.created_at ? 1 : -1)),
  }));
  return { data: users, error: null };
}

export const createUser = (row) =>
  run((s) => s.from('researchers').insert(row).select());

export async function updateUser(id, row) {
  const res = await run((s) => s.from('researchers').update(row).eq('id', id).select());
  if (!res.error && (!res.data || res.data.length === 0)) return { data: null, error: GONE, gone: true };
  return res;
}

// Deleting something already deleted is treated as success
export const deleteUser = (id) =>
  run((s) => s.from('researchers').delete().eq('id', id).select());

export const createPaper = (row) =>
  run((s) => s.from('papers').insert(row).select());

export async function updatePaper(id, row) {
  const res = await run((s) => s.from('papers').update(row).eq('id', id).select());
  if (!res.error && (!res.data || res.data.length === 0)) return { data: null, error: GONE, gone: true };
  return res;
}

export const deletePaper = (id) =>
  run((s) => s.from('papers').delete().eq('id', id).select());
