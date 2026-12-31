"use client";

import { MoonIcon } from "@/components/icons";
import { toggleTheme, useIsDark } from "@/lib/theme";

export default function ThemeButton() {
  const dark = useIsDark();
  return (
    <button
      type="button"
      className="tone"
      aria-label="Evening colours"
      aria-pressed={dark}
      onClick={toggleTheme}
    >
      <MoonIcon />
    </button>
  );
}
