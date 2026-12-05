import { useEffect, useState } from "react";
import { OWEN } from "../config";

/** Parses "YYYY-MM-DD" as local midnight. Returns null if no date is set. */
export function birthdayTarget(): Date | null {
  if (!OWEN.birthdayDate) return null;
  const [y, m, d] = OWEN.birthdayDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0);
}

export interface BirthdayState {
  isBirthdayMode: boolean;
  msLeft: number;
  parts: { days: number; hours: number; minutes: number; seconds: number };
}

function compute(): BirthdayState {
  const target = birthdayTarget();
  const msLeft = target ? Math.max(0, target.getTime() - Date.now()) : 0;
  const s = Math.floor(msLeft / 1000);
  return {
    isBirthdayMode: msLeft === 0,
    msLeft,
    parts: { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 },
  };
}

/** Ticks once a second until the birthday, then switches to birthday mode automatically. */
export function useBirthday(): BirthdayState {
  const [state, setState] = useState(compute);
  useEffect(() => {
    if (state.isBirthdayMode) return;
    const id = window.setInterval(() => setState(compute()), 1000);
    return () => window.clearInterval(id);
  }, [state.isBirthdayMode]);
  return state;
}

export const pad = (n: number) => String(n).padStart(2, "0");
