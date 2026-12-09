"use client";

import { useSyncExternalStore } from "react";

export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(callback) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

function getPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

export default function useReducedMotionPreference() {
  return useSyncExternalStore(subscribe, getPreference, () => true);
}
