/* ==========================================================
   HERO STATUS WIDGET · savoyaground/core/hero-status.js
   Puts a Lordicon in each [data-status-icon] slot (trip, flight, chauffeur).
   Needs the Lordicon element (@lordicon/element, loaded by the page).
   ========================================================== */
(function () {
  if (window.SavoyaHeroStatus) return; window.SavoyaHeroStatus = true;
  var BASE = "https://cdn.jsdelivr.net/gh/savoyaground/core@942cee8ce554c7a78d9d61e35ddd22327b98b784/icons/lordicons/";
  var ICONS = { trip: BASE + "calendar-add.json", flight: BASE + "satellite.json", chauffeur: BASE + "chauffeur.json" };
  var COLORS = "primary:#c56129,secondary:#dd9058";
  function run() {
    document.querySelectorAll("[data-status-icon]").forEach(function (slot) {
      var src = ICONS[slot.dataset.statusIcon];
      if (!src || slot.querySelector("lord-icon")) return;
      slot.innerHTML = '<lord-icon src="' + src + '" trigger="loop(3500)" loading="lazy" colors="' + COLORS + '"></lord-icon>';
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
