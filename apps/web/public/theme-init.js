(function () {
  try {
    var cookieMatch = document.cookie.match(/(?:^|;\s*)mq_theme=(dark|light)(?:;|$)/);
    var stored = null;
    try {
      stored = window.localStorage.getItem("mq-theme");
    } catch {
      stored = null;
    }
    var theme = cookieMatch
      ? cookieMatch[1]
      : stored === "dark" || stored === "light"
        ? stored
        : "dark";

    var root = document.documentElement;
    root.setAttribute("data-theme", theme);
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  } catch {
    document.documentElement.setAttribute("data-theme", "dark");
    document.documentElement.classList.add("dark");
  }
})();
