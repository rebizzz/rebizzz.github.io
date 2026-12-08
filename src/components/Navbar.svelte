<script lang="ts">
  import { onMount } from 'svelte';
  import { NAV_LINKS, SITE, AUTHOR } from '../config';

  let mobileOpen = $state(false);
  let mediaOpen = $state(false);
  let mobileMediaOpen = $state(false);
  let currentPath = $state('/');

  let dropdownBtnEl: HTMLButtonElement | undefined = $state();
  let hamburgerBtnEl: HTMLButtonElement | undefined = $state();

  onMount(() => {
    currentPath = window.location.pathname;

    function onBodyClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('.nav-dropdown')) {
        mediaOpen = false;
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (mediaOpen) {
          mediaOpen = false;
          dropdownBtnEl?.focus();
        }
        if (mobileOpen) {
          mobileOpen = false;
          hamburgerBtnEl?.focus();
        }
      }
    }

    document.addEventListener('click', onBodyClick);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('click', onBodyClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  });

  function isActive(path: string) {
    if (path === '/') return currentPath === '/' || currentPath.startsWith('/posts');
    return currentPath.startsWith(path);
  }

  function isDropdownActive(children: Array<{ path: string }>) {
    return children.some((c) => currentPath.startsWith(c.path));
  }

  function openSearch() {
    mobileOpen = false;
    mediaOpen = false;
    window.dispatchEvent(new CustomEvent('open-search'));
  }

  function getIconKind(label: string): string {
    const key = label.toLowerCase();
    if (key === 'home') return 'home';
    if (key === 'archive') return 'archive';
    if (key === 'media') return 'media';
    if (key === 'anime') return 'anime';
    if (key === 'movies') return 'movies';
    if (key === 'music') return 'music';
    if (key === 'guestbook') return 'guestbook';
    if (key === 'about') return 'about';
    return 'dot';
  }
</script>

{#snippet navIcon(kind: string, size = 15)}
  {#if kind === 'home'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3V10.5z" />
    </svg>
  {:else if kind === 'archive'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v12h14V8M10 12h4" />
    </svg>
  {:else if kind === 'media'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
    </svg>
  {:else if kind === 'anime'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M8 3l4 3 4-3" />
    </svg>
  {:else if kind === 'movies'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
    </svg>
  {:else if kind === 'music'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  {:else if kind === 'guestbook'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 20h16M4 16l11-11 3 3-11 11H4v-3z" />
    </svg>
  {:else if kind === 'about'}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-5M12 8h.01" />
    </svg>
  {:else}
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
    </svg>
  {/if}
{/snippet}

<header class="nav-shell">
  <nav class="nav" aria-label="Main navigation">
    <div class="nav-left">
      <a class="nav-brand" href="/">
        <img src={AUTHOR.logo} alt={SITE.title} width="28" height="28" />
        <span class="brand-text">{SITE.title}</span>
      </a>
    </div>

    <div class="nav-links" role="list">
      {#each NAV_LINKS as link}
        {#if link.children}
          <div class="nav-dropdown" role="listitem">
            <button
              bind:this={dropdownBtnEl}
              type="button"
              class="nav-link nav-dropdown-btn {isDropdownActive(link.children) ? 'active' : ''}"
              aria-expanded={mediaOpen}
              aria-haspopup="menu"
              onclick={(e) => { e.stopPropagation(); mediaOpen = !mediaOpen; }}
            >
              {@render navIcon(getIconKind(link.label), 15)}
              <span>{link.label}</span>
              <svg
                class="dropdown-chevron {mediaOpen ? 'open' : ''}"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {#if mediaOpen}
              <div class="nav-dropdown-panel" role="menu">
                {#each link.children as child}
                  <a
                    href={child.path}
                    class="nav-dropdown-item {isActive(child.path) ? 'active' : ''}"
                    role="menuitem"
                    onclick={() => (mediaOpen = false)}
                  >
                    {@render navIcon(getIconKind(child.label), 15)}
                    <span>{child.label}</span>
                  </a>
                {/each}
              </div>
            {/if}
          </div>
        {:else}
          <a
            href={link.path}
            role="listitem"
            class="nav-link {isActive(link.path) ? 'active' : ''}"
            data-route={link.path.replace('/', '') || 'home'}
          >
            {@render navIcon(getIconKind(link.label), 15)}
            <span>{link.label}</span>
          </a>
        {/if}
      {/each}
    </div>

    <div class="nav-tools">
      <button
        type="button"
        class="search-trigger"
        title="Search posts (⌘K)"
        aria-label="Open search"
        onclick={openSearch}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span class="search-trigger-label">Search</span>
        <kbd class="search-kbd">⌘K</kbd>
      </button>

      <button
        bind:this={hamburgerBtnEl}
        type="button"
        class="icon-btn nav-hamburger"
        title={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav-drawer"
        onclick={() => (mobileOpen = !mobileOpen)}
      >
        {#if mobileOpen}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        {:else}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        {/if}
      </button>
    </div>
  </nav>

  {#if mobileOpen}
    <div id="mobile-nav-drawer" class="mobile-nav" role="navigation" aria-label="Mobile navigation">
      {#each NAV_LINKS as link}
        {#if link.children}
          <button
            type="button"
            class="mobile-nav-link {isDropdownActive(link.children) ? 'active' : ''}"
            aria-expanded={mobileMediaOpen}
            onclick={() => (mobileMediaOpen = !mobileMediaOpen)}
          >
            {@render navIcon(getIconKind(link.label), 16)}
            <span>{link.label}</span>
            <svg
              class="dropdown-chevron mobile-chevron {mobileMediaOpen ? 'open' : ''}"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {#if mobileMediaOpen}
            {#each link.children as child}
              <a
                href={child.path}
                class="mobile-nav-link mobile-nav-child {isActive(child.path) ? 'active' : ''}"
                onclick={() => (mobileOpen = false)}
              >
                {@render navIcon(getIconKind(child.label), 15)}
                <span>{child.label}</span>
              </a>
            {/each}
          {/if}
        {:else}
          <a
            href={link.path}
            class="mobile-nav-link {isActive(link.path) ? 'active' : ''}"
            onclick={() => (mobileOpen = false)}
          >
            {@render navIcon(getIconKind(link.label), 16)}
            <span>{link.label}</span>
          </a>
        {/if}
      {/each}
      <button type="button" class="mobile-nav-link mobile-search-btn" onclick={openSearch}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span>Search</span>
        <kbd class="search-kbd mobile-search-kbd">⌘K</kbd>
      </button>
    </div>
  {/if}
</header>

<style>
  .nav-shell {
    position: sticky;
    top: 0;
    z-index: 50;
    width: 100%;
    background: var(--page-bg, #141210);
    border-bottom: 1px solid var(--border);
  }

  .nav {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin: 0 auto;
    max-width: 1120px;
    padding: 12px 24px;
    background: var(--page-bg, #141210);
  }

  .nav-left {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .nav-brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    overflow: hidden;
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-weight: 600;
    font-size: 15px;
    letter-spacing: -0.015em;
    color: var(--fg);
    text-decoration: none;
    white-space: nowrap;
    transition: color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .nav-brand:hover {
    color: var(--primary);
  }

  .nav-brand img {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-small, 4px);
    border: 1px solid var(--border);
    object-fit: cover;
    flex-shrink: 0;
  }

  .brand-text {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .nav-dropdown {
    position: relative;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: var(--radius-small, 4px);
    border: 1px solid transparent;
    background: transparent;
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 14px;
    font-weight: 500;
    color: var(--fg-muted);
    text-decoration: none;
    cursor: pointer;
    white-space: nowrap;
    transition: color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      background-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .nav-link:hover {
    background: var(--surface-elevated);
    color: var(--fg);
  }

  .nav-link.active {
    color: var(--primary);
    background: var(--card-bg);
    border-color: var(--border);
  }

  .nav-link:focus-visible,
  .search-trigger:focus-visible,
  .icon-btn:focus-visible,
  .nav-brand:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  .dropdown-chevron {
    transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
    display: inline-flex;
  }

  .dropdown-chevron.open {
    transform: rotate(180deg);
  }

  .nav-dropdown-panel {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-medium, 8px);
    padding: 6px;
    min-width: 176px;
    z-index: 60;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .nav-dropdown-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: var(--radius-small, 4px);
    border: 1px solid transparent;
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 13.5px;
    font-weight: 500;
    color: var(--fg-muted);
    text-decoration: none;
    white-space: nowrap;
    transition: background-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .nav-dropdown-item:hover {
    background: var(--surface-elevated);
    color: var(--fg);
  }

  .nav-dropdown-item.active {
    color: var(--primary);
    background: var(--surface-elevated);
    border-color: var(--border);
  }

  .nav-dropdown-item:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
  }

  .nav-tools {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .search-trigger {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 34px;
    padding: 0 10px;
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-small, 4px);
    color: var(--fg-muted);
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      background-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .search-trigger:hover {
    border-color: var(--primary);
    color: var(--fg);
    background: var(--surface-elevated);
  }

  .search-kbd {
    font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    font-size: 11px;
    font-weight: 500;
    line-height: 1;
    padding: 3px 6px;
    border-radius: var(--radius-small, 4px);
    background: var(--surface-elevated);
    border: 1px solid var(--border);
    color: var(--fg-muted);
  }

  .icon-btn {
    width: 34px;
    height: 34px;
    border: 1px solid var(--border);
    border-radius: var(--radius-small, 4px);
    background: var(--card-bg);
    color: var(--fg);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      background-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .icon-btn:hover {
    border-color: var(--primary);
    color: var(--primary);
    background: var(--surface-elevated);
  }

  .nav-hamburger {
    display: none;
  }

  .mobile-nav {
    display: none;
    flex-direction: column;
    background: var(--card-bg);
    border-top: 1px solid var(--border);
    padding: 10px 16px 14px;
    gap: 4px;
  }

  .mobile-nav-link {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px 12px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-small, 4px);
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 14px;
    font-weight: 500;
    color: var(--fg);
    text-decoration: none;
    text-align: left;
    cursor: pointer;
    transition: background-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .mobile-nav-link:hover,
  .mobile-nav-link.active {
    background: var(--surface-elevated);
    border-color: var(--border);
    color: var(--primary);
  }

  .mobile-nav-link:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
  }

  .mobile-chevron {
    margin-left: auto;
  }

  .mobile-nav-child {
    padding-left: 30px;
    color: var(--fg-muted);
  }

  .mobile-search-kbd {
    margin-left: auto;
  }

  @media (max-width: 1024px) {
    .nav-links {
      display: none;
    }

    .nav-hamburger {
      display: inline-flex;
    }

    .mobile-nav {
      display: flex;
    }
  }

  @media (max-width: 640px) {
    .nav {
      padding: 12px 16px;
    }

    .search-trigger-label {
      display: none;
    }
  }
</style>
