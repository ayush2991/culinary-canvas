(function (global) {
  const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
  }

  function getInitials(title) {
    return String(title ?? "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => (word[0] ? word[0].toUpperCase() : ""))
      .join("");
  }

  function createSlugFromTitle(title) {
    return String(title ?? "")
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function isImageReference(ref) {
    if (typeof ref !== "string") return false;
    return /\.(jpg|jpeg|png|webp|gif)$/i.test(ref) || ref.startsWith("images/");
  }

  function isSafeUrl(url) {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith("images/")) return !trimmed.includes("..");
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function isTypingElement(el) {
    return Boolean(
      el &&
      (el.tagName === "INPUT" ||
        el.tagName === "TEXTAREA" ||
        el.tagName === "SELECT" ||
        el.isContentEditable)
    );
  }

  global.CulinaryCanvas = global.CulinaryCanvas || {};
  global.CulinaryCanvas.utils = {
    escapeHtml,
    getInitials,
    createSlugFromTitle,
    isImageReference,
    isSafeUrl,
    isTypingElement,
  };
})(globalThis);
