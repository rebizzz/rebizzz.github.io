<script>
  import { onMount } from 'svelte';
  import { LASTFM } from '../../config';

  let state = 'loading'; // loading | live | offline
  let tracks = [];

  const fallback = [
    { artist: 'Aimer',         title: 'Brave Shine',      url: 'https://www.last.fm/music/Aimer/_/Brave+Shine',              nowPlaying: true,  when: 'now' },
    { artist: 'Kenshi Yonezu', title: 'Lemon',            url: 'https://www.last.fm/music/Kenshi+Yonezu/_/Lemon',            nowPlaying: false, when: '2h ago' },
    { artist: 'YOASOBI',       title: 'Idol',             url: 'https://www.last.fm/music/YOASOBI/_/Idol',                   nowPlaying: false, when: 'yesterday' },
    { artist: 'Eve',           title: 'Kaikai Kitan',     url: 'https://www.last.fm/music/Eve/_/Kaikai+Kitan',               nowPlaying: false, when: '2d ago' },
    { artist: 'Vaundy',        title: 'Kaiju no Hanauta', url: 'https://www.last.fm/music/Vaundy/_/Kaiju+no+Hanauta',        nowPlaying: false, when: '3d ago' },
  ];

  function relativeTime(uts) {
    const diff = Math.floor((Date.now() / 1000) - uts);
    if (diff < 3600)       return `${Math.max(1, Math.floor(diff / 60))}m ago`;
    if (diff < 86400)      return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 86400 * 2)  return 'yesterday';
    return `${Math.floor(diff / 86400)}d ago`;
  }

  const CACHE_KEY = `lfm-widget-${LASTFM.user}`;
  const CACHE_TTL = 90 * 1000; // 90 seconds
  const LFM_PLACEHOLDER = '2a96cbd8b46e442fc41c2b86b821562f';

  onMount(() => {
    // If no API key is configured, show fallback data and mark as offline
    if (!LASTFM.key) {
      tracks = fallback;
      state = 'offline';
      return;
    }

    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) { const { ts, data } = JSON.parse(raw); if (Date.now() - ts < CACHE_TTL) { tracks = data; state = 'live'; } }
    } catch {}

    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 6000);
    (async () => {
      try {
        const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${LASTFM.user}&api_key=${LASTFM.key}&format=json&limit=5`;
        const res = await fetch(url, { signal: controller.signal });
        const json = await res.json();
        if (json.error) throw new Error(json.message);
        tracks = (json.recenttracks?.track ?? []).map(t => {
          const img = t.image?.find(i => i.size === 'medium')?.['#text'];
          return {
            artist: t.artist?.['#text'] ?? 'Unknown',
            title: t.name,
            url: t.url ?? null,
            cover: img && !img.includes(LFM_PLACEHOLDER) ? img : null,
            nowPlaying: t['@attr']?.nowplaying === 'true',
            when: t['@attr']?.nowplaying === 'true' ? 'now' : relativeTime(Number(t.date?.uts)),
          };
        });
        state = 'live';
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: tracks })); } catch {}
      } catch(err) {
        if (err.name === 'AbortError') return;
        if (state !== 'live') { tracks = fallback; state = 'offline'; }
      } finally {
        clearTimeout(tid);
      }
    })();
    return () => { clearTimeout(tid); controller.abort(); };
  });
</script>

<div class="card">
  <div class="widget-title" style="display:flex;align-items:center;justify-content:space-between;gap:8px">
    <span style="display:inline-flex;align-items:center;gap:6px;min-width:0">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
      <span>Last.fm — @{LASTFM.user}</span>
    </span>
    <span class="lfm-badge">
      {state === 'loading' ? 'syncing' : state === 'offline' ? 'cached' : 'live'}
    </span>
  </div>
  <div class="lfm-list">
    {#if state === 'loading'}
      {#each Array(5) as _}
        <div class="lfm-row" aria-hidden="true">
          <div class="lfm-icon-slot sk" style="border-radius:var(--radius-small, 4px)"></div>
          <div style="flex:1;display:flex;flex-direction:column;gap:4px">
            <div class="sk-line" style="width:80%"></div>
            <div class="sk-line" style="width:50%;height:9px"></div>
          </div>
        </div>
      {/each}
    {:else if tracks.length === 0}
      <div class="lfm-empty">No recent tracks</div>
    {:else}
      {#each tracks as t, i}
        <a
          class="lfm-row {t.nowPlaying ? 'playing' : ''}"
          style="animation:lfm-in 160ms {i*28}ms cubic-bezier(.4,0,.2,1) both"
          href={t.url ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
        >
          {#if t.cover}
            <div class="lfm-cover" style="background-image:url({t.cover});background-size:cover;background-position:center">
              {#if t.nowPlaying}
                <span class="lfm-bars" aria-label="Now playing"><i></i><i></i><i></i></span>
              {/if}
            </div>
          {:else}
            <div class="lfm-icon-slot" class:is-playing={t.nowPlaying} aria-hidden={!t.nowPlaying}>
              {#if t.nowPlaying}
                <span class="lfm-bars" aria-label="Now playing"><i></i><i></i><i></i></span>
              {:else}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
              {/if}
            </div>
          {/if}
          <div style="min-width:0;flex:1">
            <div class="lfm-title">{t.title}</div>
            <div class="lfm-meta">{t.artist} <span style="color:var(--meta-divider)">·</span> {t.when}</div>
          </div>
        </a>
      {/each}
    {/if}
  </div>
</div>

<style>
  @keyframes lfm-in {
    from { opacity: 0; transform: translateY(4px); }
    to   { opacity: 1; transform: none; }
  }

  .lfm-badge {
    font-size: 10px;
    line-height: 1;
    color: var(--fg-muted);
    font-family: var(--font-mono);
    background: var(--surface-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-small, 4px);
    padding: 3px 6px;
    flex-shrink: 0;
    letter-spacing: 0.04em;
    text-transform: lowercase;
  }

  .lfm-icon-slot {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--fg-muted);
  }
  .lfm-icon-slot.is-playing {
    color: var(--primary);
  }

  a.lfm-row {
    color: inherit;
    text-decoration: none;
    padding: 4px 6px;
    margin: -4px -6px;
    border-radius: var(--radius-small, 4px);
    transition: background 120ms ease;
  }
  a.lfm-row:hover {
    background: var(--surface-elevated);
  }
  .lfm-empty {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--fg-muted);
    padding: 12px 0;
    letter-spacing: 0.04em;
  }
</style>
