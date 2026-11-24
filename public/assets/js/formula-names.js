// Function names per language. The engine always uses the internal English name (SUM);
// a French formula is converted to that form when it is entered, so one parser and one set of tests serve both.
// NOTE: the French names are standard Excel terms written without access to Microsoft's published French
// terminology. They must be checked by a French speaker who uses Excel before release.
(function () {
  const FR_TO_EN = {
    'VRAI': 'TRUE', 'FAUX': 'FALSE', 'SOMME': 'SUM', 'SOMME.SI': 'SUMIF', 'SI': 'IF', 'ET': 'AND', 'OU': 'OR', 'NB.SI': 'COUNTIF',
    'RECHERCHEV': 'VLOOKUP', 'RECHERCHEX': 'XLOOKUP', 'MOYENNE': 'AVERAGE', 'MIN': 'MIN', 'MAX': 'MAX', 'ARRONDI': 'ROUND', 'NB': 'COUNT',
  };
  const EN_TO_FR = Object.fromEntries(Object.entries(FR_TO_EN).map(([fr, en]) => [en, fr]));
  // Convert a French formula (SOMME(A1;A4)) to the internal form (SUM(A1,A4)).
  // Only names outside quotes are changed, and semicolons outside quotes become commas.
  function toInternal(formula) {
    let out = '', inQuote = false;
    for (let i = 0; i < formula.length; i++) {
      const ch = formula[i];
      if (ch === '"') { inQuote = !inQuote; out += ch; continue; }
      if (inQuote) { out += ch; continue; }
      if (ch === ';') { out += ','; continue; }
      out += ch;
    }
    out = out.replace(/\b(VRAI|FAUX)\b/gi, m => FR_TO_EN[m.toUpperCase()]);
    // then rename whole function names (longest first, so SOMME.SI is not cut to SOMME)
    const names = Object.keys(FR_TO_EN).sort((a, b) => b.length - a.length);
    for (const fr of names) {
      out = out.replace(new RegExp('(^|[^A-Za-z.])' + fr.replace('.', '\\.') + '(?=\\s*\\()', 'gi'), (m, pre) => pre + FR_TO_EN[fr]);
    }
    return out;
  }
  // Show an internal formula in French for a French learner (SUM(A1,A4) -> SOMME(A1;A4)).
  function toDisplay(formula) {
    let out = formula.replace(/(^|[^A-Za-z.])([A-Z][A-Z.]*)(?=\s*\()/g, (m, pre, name) => (EN_TO_FR[name] ? pre + EN_TO_FR[name] : m));
    out = out.replace(/\b(TRUE|FALSE)\b/g, m => EN_TO_FR[m]);
    let inQuote = false, res = '';
    for (const ch of out) { if (ch === '"') inQuote = !inQuote; res += (ch === ',' && !inQuote) ? ';' : ch; }
    return res;
  }
  const api = { toInternal, toDisplay, FR_TO_EN, EN_TO_FR };
  if (typeof module !== 'undefined') module.exports = api; else window.FormulaNames = api;
})();
