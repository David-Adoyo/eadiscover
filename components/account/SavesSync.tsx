'use client';
import { useEffect } from 'react';
import { mergeSaves } from '@/app/account/saves-actions';
import { adoptServerSaves } from '@/lib/saved';

const KEY = 'ead:saved:v1';
/** Rendered on signed-in pages: merges this device's saves with the account's, once per page view. */
export function SavesSync() {
  useEffect(() => {
    let local: string[] = [];
    try { local = JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch {}
    mergeSaves(local).then((merged) => { if (merged) adoptServerSaves(merged); }).catch(() => {});
  }, []);
  return null;
}
