"use client";

import { useEffect } from "react";

import { canAnimate, startRevealObserver } from "./reveal-observer";

/**
 * Turns on scroll reveals for every page. Mounted once in the root layout;
 * content stays visible if this never runs.
 */
export function MotionRoot() {
  useEffect(() => {
    if (!canAnimate()) {
      return;
    }
    const html = document.documentElement;
    const stop = startRevealObserver(document.body);
    html.classList.add("motion-ready");
    return () => {
      stop();
      html.classList.remove("motion-ready");
    };
  }, []);
  return null;
}
