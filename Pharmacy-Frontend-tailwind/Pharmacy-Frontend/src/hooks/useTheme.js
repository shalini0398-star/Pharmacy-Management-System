import { useState } from "react";

// Light / dark switch (same storage key as the storefront navbar)
function useTheme() {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggleTheme = () => {
    const next = !isDark;

    document.documentElement.classList.toggle("dark", next);

    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage unavailable - the theme still changes for this session
    }

    setIsDark(next);
  };

  return { isDark, toggleTheme };
}

export default useTheme;
