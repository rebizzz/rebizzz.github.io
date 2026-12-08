<script lang="ts">
  import { onMount } from 'svelte';

  let visible = $state(false);

  onMount(() => {
    const handleScroll = () => {
      visible = window.scrollY > 300;
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  });

  function scrollToTop() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }
</script>

{#if visible}
  <button
    type="button"
    class="back-to-top"
    onclick={scrollToTop}
    aria-label="Back to top"
    title="Back to top"
  >
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
    <span>Top</span>
  </button>
{/if}

<style>
  .back-to-top {
    position: fixed;
    bottom: 1.5rem;
    right: 1.5rem;
    height: 36px;
    padding: 0 12px;
    border-radius: var(--radius-small, 4px);
    background: var(--card-bg);
    color: var(--fg);
    border: 1px solid var(--border);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 13px;
    font-weight: 500;
    z-index: 200;
    transition: border-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      background-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .back-to-top:hover {
    border-color: var(--primary);
    color: var(--primary);
    background: var(--surface-elevated);
  }

  .back-to-top:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .back-to-top {
      transition: none;
    }
  }
</style>
