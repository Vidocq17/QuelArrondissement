<script>
  let position = null;
  let commune = null;
  let postalCode = null;
  let departement = null;
  let streetLabel = null;
  let error = null;
  let loading = false;
  let revealed = false;

  async function getLocationData() {
    loading = true;
    error = null;
    revealed = false;
    commune = null;
    postalCode = null;
    console.log('début de la fonction')
    try {
      const pos = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 8000
        })
      );
      position = pos;

      const { latitude, longitude } = pos.coords;

      const response = await fetch(
        `https://api-adresse.data.gouv.fr/reverse/?lon=${longitude}&lat=${latitude}`
      );
      const data = await response.json();
      console.log('données reçues', data);

      if (data.features && data.features.length > 0) {
        const props = data.features[0].properties;
        const commune     = props.city;
        const postalCode  = props.postcode;
        const streetLabel = props.label;
        const departement = postalCode?.slice(0, 2);
        revealed = true;
        alert('Vous êtes actuellement dans le ' + postalCode.slice(0, 2) + 'ème arrondissement. ' );
      } else {
        throw new Error("Aucune adresse trouvée à cet endroit.");
      }
    } catch (e) {
      error = e.message || "Géolocalisation refusée ou indisponible.";
    } finally {
      loading = false;
    }
  }

  // Libellé département lisible
  const deptNames = {
    '75': 'Paris', '77': 'Seine-et-Marne', '78': 'Yvelines',
    '91': 'Essonne', '92': 'Hauts-de-Seine', '93': 'Seine-Saint-Denis',
    '94': 'Val-de-Marne', '95': "Val-d'Oise"
  };
  const deptName = $derived(deptNames[departement] ?? departement);

</script>

<svelte:head>
  <title>Où suis-je ? · Île-de-France</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Karla:wght@300;400;500&display=swap" rel="stylesheet" />
</svelte:head>

<!-- Fond parchemin avec grain SVG -->
<div class="page">
  <svg class="grain" xmlns="http://www.w3.org/2000/svg" width="0" height="0">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feBlend in="SourceGraphic" mode="multiply"/>
    </filter>
  </svg>
  <div class="noise-overlay"></div>

  <!-- Lignes de fond type papier -->
  <div class="ruled-lines" aria-hidden="true">
    {#each Array(24) as _}
      <div class="ruled-line"></div>
    {/each}
  </div>

  <main>
    <!-- En-tête -->
    <header>
      <div class="ornament top-ornament" aria-hidden="true">
        <span class="bar"></span>
        <svg viewBox="0 0 40 20" width="40" height="20">
          <path d="M20 2 L36 10 L20 18 L4 10 Z" fill="none" stroke="currentColor" stroke-width="1"/>
          <circle cx="20" cy="10" r="3" fill="currentColor"/>
        </svg>
        <span class="bar"></span>
      </div>

      <p class="overline">République Française · Île-de-France</p>
      <h1>
        <em>Où</em><br />
        suis-je&thinsp;?
      </h1>
      <p class="subtitle">Géolocalisation par commune</p>

      <div class="ornament bottom-ornament" aria-hidden="true">
        <span class="bar"></span>
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M12 2 L14.5 9.5 L22 9.5 L16 14.5 L18.5 22 L12 17.5 L5.5 22 L8 14.5 L2 9.5 L9.5 9.5 Z"
                fill="none" stroke="currentColor" stroke-width="1.2"/>
        </svg>
        <span class="bar"></span>
      </div>
    </header>

    <!-- Bouton principal -->
    <div class="button-wrapper">
      <button
        class="locate-btn"
        class:loading
        onclick={getLocationData}
        disabled={loading}
        aria-label="Me localiser"
      >
        {#if loading}
          <span class="scan-line"></span>
          <span class="btn-text">Localisation…</span>
        {:else}
          <svg class="pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="22" height="22">
            <path d="M12 22s-8-7.3-8-12a8 8 0 0 1 16 0c0 4.7-8 12-8 12z"/>
            <circle cx="12" cy="10" r="2.5"/>
          </svg>
          <span class="btn-text">Me localiser</span>
        {/if}
      </button>
      <p class="btn-caption">Cliquez pour révéler votre position</p>
    </div>

    <!-- Résultat -->
    {#if revealed && commune}
      <div class="result-wrapper" class:revealed>
        <div class="stamp-card">
          <div class="stamp-inner">
            <p class="stamp-label">Vous vous trouvez à</p>
            <h2 class="stamp-commune">{commune}</h2>
            <div class="stamp-divider"></div>
            <div class="stamp-meta">
              <span class="stamp-cp">{postalCode}</span>
              <span class="stamp-dot">·</span>
              <span class="stamp-dept">{deptName}</span>
            </div>
            {#if streetLabel}
              <p class="stamp-street">{streetLabel}</p>
            {/if}
            <div class="stamp-coords">
              {position.coords.latitude.toFixed(5)}°N &ensp; {position.coords.longitude.toFixed(5)}°E
            </div>
          </div>
          <!-- Coin décoratif -->
          <div class="corner tl"></div>
          <div class="corner tr"></div>
          <div class="corner bl"></div>
          <div class="corner br"></div>
        </div>
      </div>
    {/if}

    <!-- Erreur -->
    {#if error}
      <div class="error-box">
        <p>⚠ {error}</p>
      </div>
    {/if}
  </main>

  <!-- Pied de page -->
  <footer>
    <p>Données · <a href="https://adresse.data.gouv.fr" target="_blank" rel="noopener">Base Adresse Nationale</a></p>
  </footer>
</div>

<style>
  /* ── Variables ─────────────────────────────────── */
  :root {
    --ink:     #1c1410;
    --ink-mid: #5a4a3a;
    --ink-faint:#b0a090;
    --parchment: #f5f0e4;
    --parchment-dark: #ede5d0;
    --accent:  #8b1a1a;
    --gold:    #b8860b;
    --rule:    rgba(90,74,58,0.12);
  }

  :global(*, *::before, *::after) { box-sizing: border-box; margin: 0; padding: 0; }
  :global(html, body) {
    height: 100%;
    background: var(--parchment);
    color: var(--ink);
    font-family: 'Karla', sans-serif;
  }

  /* ── Page ────────────────────────────────────── */
  .page {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    background: var(--parchment);
    position: relative;
    overflow: hidden;
  }

  /* Bruit de grain pour texture parchemin */
  .noise-overlay {
    position: fixed; inset: 0; pointer-events: none; z-index: 100;
    opacity: 0.04;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
    background-size: 200px 200px;
  }

  /* Lignes réglées */
  .ruled-lines {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 48px 0;
  }
  .ruled-line {
    width: 100%;
    height: 1px;
    background: var(--rule);
  }

  .grain { display: none; }

  /* ── Main ─────────────────────────────────────── */
  main {
    position: relative; z-index: 1;
    flex: 1;
    display: flex; flex-direction: column; align-items: center;
    gap: 3rem;
    padding: 5rem 1.5rem 2rem;
    max-width: 540px; width: 100%;
  }

  /* ── Header ───────────────────────────────────── */
  header {
    text-align: center;
    display: flex; flex-direction: column; align-items: center;
    gap: 0.5rem;
    animation: fadeUp 0.8s ease both;
  }

  .ornament {
    display: flex; align-items: center; gap: 0.75rem;
    color: var(--gold);
    width: 100%;
    max-width: 280px;
  }
  .bar {
    flex: 1;
    height: 1px;
    background: var(--gold);
    opacity: 0.6;
  }

  .overline {
    font-family: 'Karla', sans-serif;
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--ink-mid);
    margin-top: 0.75rem;
  }

  h1 {
    font-family: 'Cormorant Garamond', serif;
    font-size: clamp(4rem, 12vw, 6.5rem);
    font-weight: 300;
    line-height: 0.9;
    color: var(--ink);
    letter-spacing: -0.02em;
    text-align: center;
  }
  h1 em {
    font-style: italic;
    color: var(--accent);
    font-weight: 300;
  }

  .subtitle {
    font-size: 0.72rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 0.5rem;
  }

  /* ── Bouton ───────────────────────────────────── */
  .button-wrapper {
    display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
    animation: fadeUp 0.8s 0.2s ease both;
  }

  .locate-btn {
    position: relative; overflow: hidden;
    display: flex; align-items: center; gap: 0.8rem;
    padding: 1rem 2.5rem;
    background: var(--ink);
    color: var(--parchment);
    border: none;
    font-family: 'Karla', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    letter-spacing: 0.08em;
    cursor: pointer;
    outline: 2px solid transparent;
    outline-offset: 3px;
    transition: background 0.2s, transform 0.1s, outline-color 0.2s;
  }
  .locate-btn::before {
    content: '';
    position: absolute; inset: 2px;
    border: 1px solid rgba(255,255,255,0.12);
    pointer-events: none;
  }
  .locate-btn:hover:not(:disabled) {
    background: var(--accent);
    outline-color: var(--accent);
  }
  .locate-btn:active:not(:disabled) { transform: scale(0.97); }
  .locate-btn:disabled { opacity: 0.7; cursor: not-allowed; }

  .pin-icon { flex-shrink: 0; }

  /* Ligne de scan pendant le loading */
  .scan-line {
    position: absolute; left: 0; top: 0;
    width: 3px; height: 100%;
    background: var(--parchment);
    opacity: 0.4;
    animation: scan 1.2s ease-in-out infinite alternate;
  }
  @keyframes scan {
    from { left: 0; }
    to   { left: calc(100% - 3px); }
  }

  .btn-caption {
    font-size: 0.68rem;
    color: var(--ink-faint);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  /* ── Carte résultat ───────────────────────────── */
  .result-wrapper {
    width: 100%;
    opacity: 0; transform: scale(0.9) translateY(12px);
    transition: opacity 0.5s ease, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .result-wrapper.revealed {
    opacity: 1; transform: scale(1) translateY(0);
  }

  .stamp-card {
    position: relative;
    background: var(--parchment-dark);
    border: 1.5px solid rgba(90,74,58,0.3);
    padding: 2.5rem 2rem;
    text-align: center;
  }

  /* Coins décoratifs */
  .corner {
    position: absolute; width: 16px; height: 16px;
    border-color: var(--gold);
    border-style: solid;
    opacity: 0.7;
  }
  .corner.tl { top: 6px; left: 6px; border-width: 1.5px 0 0 1.5px; }
  .corner.tr { top: 6px; right: 6px; border-width: 1.5px 1.5px 0 0; }
  .corner.bl { bottom: 6px; left: 6px; border-width: 0 0 1.5px 1.5px; }
  .corner.br { bottom: 6px; right: 6px; border-width: 0 1.5px 1.5px 0; }

  .stamp-inner { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }

  .stamp-label {
    font-size: 0.68rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-mid);
  }

  h2.stamp-commune {
    font-family: 'Cormorant Garamond', serif;
    font-size: clamp(2.2rem, 8vw, 3.5rem);
    font-weight: 600;
    line-height: 1;
    color: var(--ink);
    letter-spacing: -0.01em;
  }

  .stamp-divider {
    width: 60px; height: 1px;
    background: var(--gold);
    margin: 0.25rem 0;
  }

  .stamp-meta {
    display: flex; align-items: center; gap: 0.6rem;
    font-size: 0.85rem;
    color: var(--ink-mid);
  }
  .stamp-cp { font-weight: 500; color: var(--accent); }
  .stamp-dot { color: var(--ink-faint); }
  .stamp-dept { font-style: italic; font-family: 'Cormorant Garamond', serif; font-size: 1rem; }

  .stamp-street {
    font-size: 0.72rem;
    color: var(--ink-faint);
    max-width: 320px;
    line-height: 1.4;
  }

  .stamp-coords {
    margin-top: 0.5rem;
    font-family: 'Karla', sans-serif;
    font-size: 0.62rem;
    letter-spacing: 0.12em;
    color: var(--ink-faint);
    font-weight: 300;
  }

  /* ── Erreur ───────────────────────────────────── */
  .error-box {
    background: #fdf0f0;
    border: 1px solid #e8c0c0;
    padding: 1rem 1.5rem;
    color: var(--accent);
    font-size: 0.85rem;
    text-align: center;
    width: 100%;
  }

  /* ── Footer ───────────────────────────────────── */
  footer {
    position: relative; z-index: 1;
    padding: 1.5rem;
    font-size: 0.65rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-faint);
    text-align: center;
  }
  footer a { color: var(--ink-mid); text-decoration: none; }
  footer a:hover { color: var(--accent); }

  /* ── Animations ───────────────────────────────── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
</style>
