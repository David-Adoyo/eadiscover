'use server';
import { getViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';

// Device save ids → account rows. "place:kenya/maasai-mara" is a destination; anything else is an experience id.
const toRow = (id: string) => (id.startsWith('place:') ? { item_type: 'destination', item_ref: id.slice(6) } : { item_type: 'experience', item_ref: id });
const fromRow = (r: { item_type: string; item_ref: string }) => (r.item_type === 'destination' ? `place:${r.item_ref}` : r.item_ref);
const valid = (id: unknown): id is string => typeof id === 'string' && /^[a-z0-9:/_-]{2,200}$/.test(id);

/** Merge this device's saves into the account and return the combined list. Null when signed out. */
export async function mergeSaves(local: string[]): Promise<string[] | null> {
  const v = await getViewer();
  if (!v) return null;
  const sb = await supabaseServer();
  const rows = local.filter(valid).slice(0, 300).map((id) => ({ user_id: v.id, ...toRow(id) }));
  if (rows.length) await sb.from('saves').upsert(rows, { onConflict: 'user_id,item_type,item_ref', ignoreDuplicates: true });
  const { data } = await sb.from('saves').select('item_type, item_ref').eq('user_id', v.id).order('created_at');
  return (data ?? []).map(fromRow);
}

export async function setSave(id: string, on: boolean): Promise<void> {
  if (!valid(id)) return;
  const v = await getViewer();
  if (!v) return;
  const sb = await supabaseServer();
  const r = toRow(id);
  if (on) await sb.from('saves').upsert({ user_id: v.id, ...r }, { onConflict: 'user_id,item_type,item_ref', ignoreDuplicates: true });
  else await sb.from('saves').delete().eq('user_id', v.id).eq('item_type', r.item_type).eq('item_ref', r.item_ref);
}
