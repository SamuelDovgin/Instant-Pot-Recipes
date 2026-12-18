"use client";

import { useEffect, useEffectEvent, useState } from "react";

export function useRecipeSetting<T>(
  key: string | undefined,
  defaultValue: T,
  isValid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState(defaultValue);
  const restore = useEffectEvent((storageKey: string) => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (isValid(saved)) setValue(saved);
    } catch {
      // The calculator still opens with its default.
    }
  });
  const storageKey = key && `pot-notes:recipe-setting:${key}:v1`;
  useEffect(() => {
    if (storageKey) restore(storageKey);
  }, [storageKey]);

  function change(nextValue: T) {
    setValue(nextValue);
    if (!storageKey || !isValid(nextValue)) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextValue));
    } catch {
      // The calculator still updates without storage.
    }
  }

  function reset() {
    setValue(defaultValue);
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // The displayed setting still resets without storage.
    }
  }

  return [value, change, reset] as const;
}
