<script lang="ts">
  import { onMount } from 'svelte';

  interface Props {
    compact?: boolean;
    title?: string;
    subtitle?: string;
  }

  let { compact = false, title = 'My Blog', subtitle = '' }: Props = $props();

  const BANNERS = [
    { src: '/assets/banner-1.webp', alt: 'Editorial header artwork 01' },
    { src: '/assets/banner-2.webp', alt: 'Editorial header artwork 02' },
    { src: '/assets/banner-3.webp', alt: 'Editorial header artwork 03' },
    { src: '/assets/banner-4.webp', alt: 'Editorial header artwork 04' },
  ];

  const DEFAULT_SUBTITLE = 'Writing about software, anime, and systems worth remembering.';

  let imgIdx = $state(0);
  let bannerTimer: ReturnType<typeof setInterval> | undefined;

  onMount(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!compact && !prefersReduced) {
      bannerTimer = setInterval(() => {
        imgIdx = (imgIdx + 1) % BANNERS.length;
      }, 5000);
    }

    return () => {
      clearInterval(bannerTimer);
    };
  });

  const activeBanner = $derived(BANNERS[imgIdx]);
</script>

<section class="banner-wrap {compact ? 'compact' : ''}" aria-label="Page header">
  <img
    src={activeBanner.src}
    class="banner-img"
    alt={activeBanner.alt}
    width="1440"
    height={compact ? 220 : 420}
    loading="eager"
    decoding="async"
    fetchpriority="high"
  />

  <div class="banner-scrim" aria-hidden="true"></div>

  <div class="banner-overlay">
    <h1 class="banner-title">{title}</h1>

    {#if !compact}
      <p class="banner-subtitle">{subtitle || DEFAULT_SUBTITLE}</p>
    {/if}
  </div>
</section>

<style>
  .banner-wrap {
    position: relative;
    width: 100%;
    height: clamp(240px, 38vw, 420px);
    margin: 0;
    background: var(--page-bg, #141210);
    overflow: hidden;
  }

  .banner-wrap.compact {
    height: clamp(160px, 22vw, 220px);
  }

  .banner-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    filter: contrast(1.04) saturate(0.85) brightness(0.76);
  }

  .banner-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(20, 18, 16, 0.32) 0%,
      rgba(20, 18, 16, 0.72) 65%,
      var(--page-bg, #141210) 100%
    );
    pointer-events: none;
  }

  .banner-overlay {
    position: relative;
    z-index: 2;
    height: 100%;
    max-width: 1120px;
    margin: 0 auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 12px;
  }

  .banner-title {
    margin: 0;
    font-family: var(--font-display, 'Newsreader', Georgia, serif);
    font-weight: 500;
    font-size: clamp(2.1rem, 4.8vw, 3.5rem);
    line-height: 1.08;
    letter-spacing: -0.025em;
    text-wrap: balance;
    text-transform: none;
    color: var(--fg, #F2EDE4);
    word-break: break-word;
  }

  .banner-subtitle {
    margin: 0;
    max-width: 58ch;
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: clamp(0.9375rem, 1.4vw, 1.0625rem);
    font-weight: 400;
    line-height: 1.5;
    color: var(--fg-muted, #A69D91);
  }

  @media (max-width: 480px) {
    .banner-overlay {
      padding: 20px 16px;
      gap: 8px;
    }
  }
</style>
