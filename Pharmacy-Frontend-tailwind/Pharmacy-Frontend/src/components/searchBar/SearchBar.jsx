import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Pill-shaped search box: opens the Medicines page with the typed name.
// size "lg" is for the home page banner, "md" for the navbar.
function SearchBar({
  size = "md",
  placeholder = "Search medicines",
  onSearched,
  className = "",
}) {
  const navigate = useNavigate();

  const [text, setText] = useState("");

  const large = size === "lg";

  const handleSubmit = (event) => {
    event.preventDefault();

    const keyword = text.trim();

    navigate(
      keyword ? `/products?keyword=${encodeURIComponent(keyword)}` : "/products"
    );

    if (onSearched) {
      onSearched();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`flex items-center rounded-full border border-border bg-surface transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 dark:border-white/10 dark:bg-dark-bg ${
        large ? "p-1.5 shadow-md" : "p-1"
      } ${className}`}
    >
      <i
        className={`bx bx-search shrink-0 text-muted ${
          large ? "pl-4 text-2xl" : "pl-3 text-xl"
        }`}
        aria-hidden="true"
      ></i>

      <input
        type="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label="Search medicines"
        className={`min-w-0 flex-1 bg-transparent px-3 text-text outline-none placeholder:text-muted dark:text-dark-text ${
          large ? "h-11 text-base" : "h-8 text-sm"
        }`}
      />

      <button
        type="submit"
        aria-label="Search"
        className={`flex shrink-0 items-center justify-center rounded-full bg-primary text-white transition hover:bg-primary/90 ${
          large ? "size-11 text-xl" : "size-8 text-lg"
        }`}
      >
        <i className="bx bx-search"></i>
      </button>
    </form>
  );
}

export default SearchBar;
