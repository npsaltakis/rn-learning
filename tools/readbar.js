// Μπάρα προόδου διαβάσματος στην κορυφή κάθε μαθήματος.
// Η έντονη γραμμή δείχνει πού βρίσκεσαι τώρα. Η αχνή δείχνει μέχρι πού έχεις φτάσει
// σε αυτό το μάθημα (μένει στο localStorage του browser, ανά σελίδα).
(() => {
  const key = "rn-learning/read" + location.pathname.replace(/index\.html$/, "");

  let best = 0;
  try { best = Number(localStorage.getItem(key)) || 0; } catch {}

  const bar = document.createElement("div");
  bar.className = "readbar";
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-label", "Πρόοδος διαβάσματος");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", "100");
  bar.innerHTML = '<div class="readbar-best"></div><div class="readbar-now"></div><span class="readbar-pct"></span>';
  const bestEl = bar.querySelector(".readbar-best");
  const nowEl = bar.querySelector(".readbar-now");
  const pctEl = bar.querySelector(".readbar-pct");

  const percent = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    if (max <= 0) return 100; // χωράει ολόκληρο στην οθόνη
    return Math.min(100, Math.max(0, Math.round((scrollY / max) * 100)));
  };

  let saved = best;
  const paint = () => {
    const now = percent();
    if (now > best) best = now;
    nowEl.style.width = now + "%";
    bestEl.style.width = best + "%";
    pctEl.textContent = best >= 100 ? "✓ Διαβάστηκε" : `${now}% · έως ${best}%`;
    bar.classList.toggle("is-done", best >= 100);
    bar.setAttribute("aria-valuenow", String(now));
    if (best !== saved) {
      saved = best;
      try { localStorage.setItem(key, String(best)); } catch {}
    }
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; paint(); });
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.body.prepend(bar);
    paint();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    // Οι εικόνες/τα code blocks μπορεί να αλλάξουν το ύψος μετά το φόρτωμα.
    addEventListener("load", onScroll);
  });
})();
