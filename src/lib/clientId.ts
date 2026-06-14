"use client";

import { supabase } from "./supabase";

const KEY = "honssulbar:clientId";
let cachedAuthId: string | null = null;

if (typeof window !== "undefined" && supabase) {
  supabase.auth.getSession().then(({ data }) => {
    cachedAuthId = data.session?.user?.id ?? null;
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    cachedAuthId = session?.user?.id ?? null;
  });
}

export function getClientId(): string {
  if (typeof window === "undefined") return "ssr";
  if (cachedAuthId) return cachedAuthId;
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(KEY, id);
  }
  return id;
}
