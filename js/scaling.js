(function (global) {
  function parseMixedNumber(token) {
    if (!token || typeof token !== "string") return null;
    const trimmed = token.trim();
    const mixed = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (mixed) {
      const den = parseInt(mixed[3], 10);
      if (den === 0) return null;
      return parseInt(mixed[1], 10) + parseInt(mixed[2], 10) / den;
    }
    const frac = trimmed.match(/^(\d+)\/(\d+)$/);
    if (frac) {
      const den = parseInt(frac[2], 10);
      if (den === 0) return null;
      return parseInt(frac[1], 10) / den;
    }
    const num = parseFloat(trimmed.replace(",", "."));
    return Number.isNaN(num) ? null : num;
  }

  function formatNumber(n) {
    if (n == null) return "";
    if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
    const whole = Math.floor(Math.abs(n));
    const fracPart = Math.abs(n) - whole;
    const dens = [2, 3, 4, 6, 8];
    let best = { err: Infinity, num: 0, den: 1 };
    for (const d of dens) {
      const num = Math.round(fracPart * d);
      const err = Math.abs(fracPart - num / d);
      if (err < best.err) {
        best = { err, num, den: d };
      }
    }
    if (best.err < 0.03 && best.num !== 0) {
      const sign = n < 0 ? "-" : "";
      if (whole === 0) return `${sign}${best.num}/${best.den}`;
      return `${sign}${whole} ${best.num}/${best.den}`;
    }
    return (Math.round(n * 100) / 100).toString();
  }

  function formatAmount(amount, unit) {
    if (amount == null) return "";
    const amt = Number(amount);
    if (Number.isNaN(amt)) return "";
    if (unit === "g" && Math.abs(amt) >= 1000) {
      return `${formatNumber(amt / 1000)} kg`;
    }
    const normalizedUnit = (unit || "").trim();
    if (normalizedUnit === "%") return `${formatNumber(amt)}%`;
    if (normalizedUnit) return `${formatNumber(amt)} ${normalizedUnit}`;
    return formatNumber(amt);
  }

  function formatStructuredIngredient(ing, factor = 1) {
    const note = ing.note ? ` (${ing.note})` : "";
    if (ing.amount == null) {
      return `${ing.rest}${note}`.replace(/\s+/g, " ").trim();
    }
    const amt = formatAmount(ing.amount * factor, ing.unit);
    return `${amt} ${ing.rest}${note}`.replace(/\s+/g, " ").trim();
  }

  function scaleIngredient(ingredient, factor) {
    if (!ingredient || typeof ingredient !== "string") return ingredient;
    let trimmed = ingredient.trim();
    const prefixMatch = trimmed.match(/^(about|approx\.?|~|approximately)\s+/i);
    const prefix = prefixMatch ? prefixMatch[0] : "";
    if (prefix) trimmed = trimmed.slice(prefix.length).trim();

    let parenWrapper = false;
    if (trimmed.startsWith("(") && trimmed.endsWith(")")) {
      parenWrapper = true;
      trimmed = trimmed.slice(1, -1).trim();
    }

    const rangeMatch = trimmed.match(
      /^(\d+(?:[.,]\d+)?|\d+\s+\d+\/\d+|\d+\/\d+)\s*(?:-|to)\s*(\d+(?:[.,]\d+)?|\d+\s+\d+\/\d+|\d+\/\d+)\b(?:\s*)(.*)$/i
    );
    if (rangeMatch) {
      const a = parseMixedNumber(rangeMatch[1]);
      const b = parseMixedNumber(rangeMatch[2]);
      if (a == null || b == null) return ingredient;
      const out =
        `${formatNumber(a * factor)}-${formatNumber(b * factor)} ${rangeMatch[3] || ""}`.trim();
      return parenWrapper ? `(${prefix}${out})` : `${prefix}${out}`;
    }

    const tokenMatch = trimmed.match(
      /^((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d+[.,]?\d*))\s*([\p{L}%µ°]{0,4})\b(?:\s*)(.*)$/u
    );
    if (tokenMatch) {
      const val = parseMixedNumber(tokenMatch[1].replace(",", "."));
      if (val == null) return ingredient;
      const unit = tokenMatch[2] || "";
      const spaceAfterNum = unit && /[\p{L}]/u.test(unit) ? " " : "";
      const combined =
        `${formatNumber(val * factor)}${spaceAfterNum}${unit}${tokenMatch[3] ? " " + tokenMatch[3] : ""}`.trim();
      const withPrefix = `${prefix}${combined}`;
      return parenWrapper ? `(${withPrefix})` : withPrefix;
    }

    return ingredient;
  }

  global.CulinaryCanvas = global.CulinaryCanvas || {};
  global.CulinaryCanvas.scaling = {
    parseMixedNumber,
    formatNumber,
    formatAmount,
    formatStructuredIngredient,
    scaleIngredient,
  };
})(globalThis);
