"use client";

import { useEffect, useRef } from "react";

/**
 * On a slow connection people type, tick a box or let the password manager fill in the form before our code
 * has loaded. Our state doesn't know about it: the button stays grey, and the next render puts the empty
 * state back into the fields. `adopt` runs once, as soon as the form works: read the fields and take over
 * what is in them.
 */
export function useEarlyInput(adopt: () => void) {
  const run = useRef(adopt);
  useEffect(() => run.current(), []);
}
