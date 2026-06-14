"use client";

import { useCallback, useEffect, useState } from "react";

const NICKNAME_KEY = "honssulbar:nickname";

/** Lightweight identity stored in localStorage. */
export function useNickname(): [string, (value: string) => void] {
  const [nickname, setNickname] = useState("");
  useEffect(() => {
    const stored = window.localStorage.getItem(NICKNAME_KEY);
    if (stored) {
      setNickname(stored);
    } else {
      const generated = `혼술러${Math.floor(Math.random() * 9000 + 1000)}`;
      window.localStorage.setItem(NICKNAME_KEY, generated);
      setNickname(generated);
    }
  }, []);
  const update = useCallback((value: string) => {
    window.localStorage.setItem(NICKNAME_KEY, value);
    setNickname(value);
  }, []);
  return [nickname, update];
}
