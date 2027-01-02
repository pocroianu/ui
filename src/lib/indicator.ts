import { useState } from "react";
import { createGlide, type GlideOptions } from "./glide.js";

/** Glides an indicator after a pointer press and moves it at once after a key press. */
export function useGlide(options?: GlideOptions) {
  const [glide] = useState(() => createGlide(options));
  return {
    ref: glide.ref,
    handlers: {
      onPointerDownCapture: glide.press,
      onKeyDownCapture: glide.press,
    },
  };
}
