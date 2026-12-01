// Κοινή αποθήκευση για όλα τα scripts του site (localStorage + χρονοσφραγίδες).
// Κάθε αλλαγή σε κλειδί που συγχρονίζεται γράφει και πότε έγινε (rn-learning/sync-meta),
// ώστε το sync.js να ξέρει ποια τιμή είναι η πιο πρόσφατη ανάμεσα σε συσκευές.
// Φορτώνει πρώτο (χωρίς defer), γιατί το χρησιμοποιούν το readbar.js, το quiz.js κ.ά.
(() => {
  const META = "rn-learning/sync-meta";
  const NEVER_SYNC = new Set(["rn-learning/api-key", "rn-learning/sync-last", META, "theme"]);

  const raw = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  // Συγχρονίζονται: πρόοδος διαβάσματος, θέση, οδηγοί, επανάληψη (rn-learning/…) και σκορ κουίζ (quiz:…)
  const syncable = (k) => typeof k === "string" && !NEVER_SYNC.has(k) && (k.startsWith("rn-learning/") || k.startsWith("quiz:"));

  const meta = () => { try { return JSON.parse(raw.get(META)) || {}; } catch { return {}; } };
  const setMeta = (m) => raw.set(META, JSON.stringify(m));

  const touch = (k, t = Date.now()) => {
    if (!syncable(k)) return;
    const m = meta();
    m[k] = t;
    setMeta(m);
    window.dispatchEvent(new CustomEvent("rn-store-change", { detail: { key: k } }));
  };

  window.rnStore = {
    get: (k) => raw.get(k),
    set(k, v) {
      const s = String(v);
      if (raw.get(k) === s) return;
      raw.set(k, s);
      touch(k);
    },
    remove(k) {
      if (raw.get(k) === null) return;
      raw.del(k);
      touch(k);
    },
    // Για το sync.js: γράφει τιμή που ήρθε από τον server, με τη δική της χρονοσφραγίδα,
    // χωρίς να τη στείλει πίσω.
    applyRemote(k, v, t) {
      if (!syncable(k)) return false;
      if (v === null) raw.del(k); else raw.set(k, String(v));
      const m = meta();
      m[k] = t;
      setMeta(m);
      return true;
    },
    syncable,
    meta,
  };
})();
