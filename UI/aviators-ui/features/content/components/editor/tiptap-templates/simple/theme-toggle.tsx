"use client";

// --- UI Primitives ---
import { Button } from "@/features/content/components/editor/tiptap-ui-primitive/button";

// --- Icons ---
import { MoonStarIcon } from "@/features/content/components/editor/tiptap-icons/moon-star-icon";
import { SunIcon } from "@/features/content/components/editor/tiptap-icons/sun-icon";
import { useTheme } from "@/components/providors/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === "dark";

  return (
    <Button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
      variant="ghost"
    >
      {isDarkMode ? (
        <MoonStarIcon className="tiptap-button-icon" />
      ) : (
        <SunIcon className="tiptap-button-icon" />
      )}
    </Button>
  );
}
