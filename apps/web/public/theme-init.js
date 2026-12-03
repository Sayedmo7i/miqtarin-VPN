(function () {
  try {
    var cookieMatch = document.cookie.match(/(?:^|;\s*)mq_theme=(dark|light)(?:;|$)/);
    var stored = null;
    try {
      stored = window.localStorage.getItem("mq-theme");
    } catch {
      stored = null;
    }
    var prefersDark =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    var theme =
      cookieMatch && (cookieMatch[1] === "dark" || cookieMatch[1] === "light")
        ? cookieMatch[1]
        : stored === "dark" || stored === "light"
          ? stored
          : prefersDark
            ? "dark"
            : "light";

    var root = document.documentElement;
    root.setAttribute("data-theme", theme);
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  } catch {
    document.documentElement.setAttribute("data-theme", "light");
    document.documentElement.classList.remove("dark");
  }
})();
