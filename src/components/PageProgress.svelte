<script lang="ts">
  import { onMount } from 'svelte';

  let scrollPct = $state(0);
  let navPct = $state(0);
  let navigating = $state(false);
  let t1: ReturnType<typeof setTimeout> | undefined;
  let t2: ReturnType<typeof setTimeout> | undefined;
  let t3: ReturnType<typeof setTimeout> | undefined;
  let t4: ReturnType<typeof setTimeout> | undefined;

  function onScroll() {
    if (navigating) return;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    scrollPct = max > 0 ? Math.min(100, Math.max(0, (h.scrollTop / max) * 100)) : 0;
  }

  function startNav() {
    navigating = true;
    navPct = 18;
    clearTimeout(t1);
    clearTimeout(t2);
    clearTimeout(t3);
    clearTimeout(t4);
    t1 = setTimeout(() => { if (navigating) navPct = 45; }, 150);
    t2 = setTimeout(() => { if (navigating) navPct = 68; }, 500);
    t3 = setTimeout(() => { if (navigating) navPct = 82; }, 1200);
  }

  function endNav() {
    navPct = 100;
    t4 = setTimeout(() => {
      navigating = false;
      navPct = 0;
      onScroll();
    }, 220);
  }

  onMount(() => {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('astro:before-preparation', startNav);
    document.addEventListener('astro:page-load', endNav);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('astro:before-preparation', startNav);
      document.removeEventListener('astro:page-load', endNav);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  });
</script>

<div
  class="page-progress"
  aria-hidden="true"
  style="
    width: {navigating ? navPct : scrollPct}%;
    transition: width {navigating ? '500ms' : '80ms'} linear;
    opacity: {navigating ? 1 : (scrollPct > 1 ? 1 : 0)};
  "
></div>

<style>
  .page-progress {
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    background: #E61919;
    border-radius: 0;
    box-shadow: none;
    pointer-events: none;
    z-index: 950;
  }

  @media (prefers-reduced-motion: reduce) {
    .page-progress {
      transition: none !important;
    }
  }
</style>
