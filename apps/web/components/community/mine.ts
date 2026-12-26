"use client";
/** What this browser remembers for posting without an account: a random key that proves a post is yours, and the name you used. */
const KEY = "gf-writer", MINE = "gf-posts", NAME = "gf-name";
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

export function writerKey(): string {
  let k = get(KEY);
  if (!k) {
    k = Array.from(crypto.getRandomValues(new Uint8Array(20)), (x) => x.toString(16).padStart(2, "0")).join("");
    set(KEY, k);
    k = get(KEY) ?? "";
  }
  return k;
}
const mine = (): string[] => { try { const v = JSON.parse(get(MINE) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
export const isMine = (id: string) => mine().includes(id);
export const addMine = (id: string) => set(MINE, JSON.stringify([...mine(), id].slice(-300)));
export const savedName = () => get(NAME) ?? "";
export const saveName = (n: string) => set(NAME, n);

export async function send(body: object): Promise<{ ok: boolean; error?: string; live?: boolean; id?: string; path?: string; votes?: number }> {
  try {
    const r = await fetch("/api/community", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await r.json();
  } catch {
    return { ok: false, error: "Couldn’t reach the server. Try again." };
  }
}
