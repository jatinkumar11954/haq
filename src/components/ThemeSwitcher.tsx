"use client";

import { useState } from "react";
import { PALETTES, UI_THEME_OPTIONS, type UiThemeKey } from "@/config/theme";
import { cssVariables } from "@/lib/theme";
import styles from "./ThemeSwitcher.module.css";

/**
 * In-memory UI theme selector letting families, hospitals, or judges switch between
 * 3 WCAG-AA-verified UI directions without touching browser storage.
 */
export function ThemeSwitcher({ inverted = false }: { inverted?: boolean }) {
  const [selected, setSelected] = useState<UiThemeKey>("trust");

  function applyTheme(key: UiThemeKey) {
    setSelected(key);
    const vars = cssVariables({ color: PALETTES[key] });
    for (const [name, value] of Object.entries(vars)) {
      document.documentElement.style.setProperty(name, value);
    }
  }

  return (
    <div
      role="group"
      aria-label="Choose UI style"
      className={`${styles.switcher} ${inverted ? styles.inverted : ""}`}
    >
      {UI_THEME_OPTIONS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={selected === id}
          className={`${styles.option} ${selected === id ? styles.active : ""}`}
          onClick={() => applyTheme(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
