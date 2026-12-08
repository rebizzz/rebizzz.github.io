<script lang="ts">
  import { onMount } from 'svelte';

  interface SearchPost {
    id: string;
    title: string;
    description?: string;
    category?: string;
    tags: string[];
  }

  interface Props {
    posts?: SearchPost[];
  }

  let { posts = [] }: Props = $props();

  let open = $state(false);
  let query = $state('');
  let activeIdx = $state(-1);
  let inputEl: HTMLInputElement | undefined = $state();
  let resultsEl: HTMLDivElement | undefined = $state();
  let lastFocusedEl: HTMLElement | null = null;

  const results = $derived(
    query.trim().length < 2
      ? []
      : posts
          .filter((p) => {
            const q = query.toLowerCase();
            return (
              p.title.toLowerCase().includes(q) ||
              (p.description ?? '').toLowerCase().includes(q) ||
              (p.category ?? '').toLowerCase().includes(q) ||
              p.tags.some((t) => t.toLowerCase().includes(q))
            );
          })
          .slice(0, 10)
  );

  $effect(() => {
    activeIdx = results.length > 0 ? 0 : -1;
  });

  function openModal() {
    lastFocusedEl = document.activeElement as HTMLElement | null;
    open = true;
    query = '';
    activeIdx = -1;
    requestAnimationFrame(() => inputEl?.focus());
  }

  function closeModal() {
    open = false;
    query = '';
    activeIdx = -1;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      requestAnimationFrame(() => lastFocusedEl?.focus());
    }
  }

  function scrollActiveIntoView(idx: number) {
    if (!resultsEl || idx < 0) return;
    const item = resultsEl.querySelectorAll<HTMLElement>('.search-result')[idx];
    item?.scrollIntoView({ block: 'nearest' });
  }

  function onGlobalKey(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (open) closeModal();
      else openModal();
      return;
    }

    if (!open) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === 'ArrowDown') {
      if (results.length === 0) return;
      e.preventDefault();
      activeIdx = (activeIdx + 1) % results.length;
      scrollActiveIntoView(activeIdx);
      return;
    }

    if (e.key === 'ArrowUp') {
      if (results.length === 0) return;
      e.preventDefault();
      activeIdx = activeIdx <= 0 ? results.length - 1 : activeIdx - 1;
      scrollActiveIntoView(activeIdx);
      return;
    }

    if (e.key === 'Enter' && activeIdx >= 0 && results[activeIdx]) {
      e.preventDefault();
      const targetUrl = `/posts/${results[activeIdx].id}`;
      closeModal();
      window.location.href = targetUrl;
    }
  }

  onMount(() => {
    window.addEventListener('keydown', onGlobalKey);
    window.addEventListener('open-search', openModal);
    return () => {
      window.removeEventListener('keydown', onGlobalKey);
      window.removeEventListener('open-search', openModal);
    };
  });

  function escapeHtml(str: string) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlight(text: string, q: string) {
    if (!q || !text) return escapeHtml(text);
    const safe = escapeHtml(text);
    const safeQ = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!safeQ) return safe;
    const re = new RegExp(`(${safeQ})`, 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }
</script>

{#if open}
  <div class="search-backdrop" onclick={closeModal} role="presentation"></div>
  <div
    class="search-modal"
    role="dialog"
    aria-modal="true"
    aria-label="Search posts"
  >
    <div class="search-bar">
      <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        bind:this={inputEl}
        bind:value={query}
        placeholder="Search posts, tags, categories..."
        class="search-input"
        type="text"
        autocomplete="off"
        spellcheck="false"
        aria-label="Search query"
        aria-activedescendant={activeIdx >= 0 ? `search-option-${activeIdx}` : undefined}
      />
      {#if query}
        <button
          type="button"
          class="search-clear"
          onclick={() => { query = ''; inputEl?.focus(); }}
          aria-label="Clear search query"
          title="Clear"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      {/if}
      <button type="button" class="search-esc" onclick={closeModal} aria-label="Close search">
        Esc
      </button>
    </div>

    <div class="search-results" bind:this={resultsEl} role="listbox" aria-label="Search results">
      {#if query.trim().length > 0 && query.trim().length < 2}
        <div class="search-hint">Type at least 2 characters to search</div>
      {:else if results.length === 0 && query.trim().length >= 2}
        <div class="search-hint">
          No matches found for "<strong>{query}</strong>"
        </div>
      {:else if results.length > 0}
        {#each results as post, i}
          <a
            id={`search-option-${i}`}
            href={`/posts/${post.id}`}
            role="option"
            aria-selected={i === activeIdx}
            class="search-result {i === activeIdx ? 'is-active' : ''}"
            onmouseenter={() => (activeIdx = i)}
            onclick={closeModal}
          >
            <div class="sr-title">{@html highlight(post.title, query)}</div>
            {#if post.description}
              <div class="sr-desc">{@html highlight(post.description, query)}</div>
            {/if}
            <div class="sr-meta">
              {#if post.category}<span class="sr-cat">{post.category}</span>{/if}
              {#each post.tags.slice(0, 3) as tag}
                <span class="sr-tag">#{tag}</span>
              {/each}
            </div>
          </a>
        {/each}
      {:else}
        <div class="search-hint">Type to search posts by title, tag, or category</div>
      {/if}
    </div>

    <div class="search-footer">
      <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
      <span><kbd>↵</kbd> Open</span>
      <span><kbd>Esc</kbd> Close</span>
      <span><kbd>⌘K</kbd> Toggle</span>
    </div>
  </div>
{/if}

<style>
  .search-backdrop {
    position: fixed;
    inset: 0;
    z-index: 900;
    background: rgba(14, 12, 10, 0.78);
  }

  .search-modal {
    position: fixed;
    top: 12vh;
    left: 50%;
    transform: translateX(-50%);
    z-index: 901;
    width: min(640px, calc(100vw - 24px));
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-medium, 8px);
    overflow: hidden;
  }

  .search-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--surface-elevated);
    overflow: hidden;
  }

  .search-icon {
    color: var(--primary);
    flex-shrink: 0;
  }

  .search-input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 14px;
    color: var(--fg);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .search-input::placeholder {
    color: var(--fg-muted);
  }

  .search-clear {
    border: 1px solid var(--border);
    background: var(--card-bg);
    cursor: pointer;
    color: var(--fg-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px;
    border-radius: var(--radius-small, 4px);
    flex-shrink: 0;
    transition: color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .search-clear:hover {
    color: var(--fg);
    border-color: var(--primary);
  }

  .search-clear:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 1px;
  }

  .search-esc {
    font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    font-size: 11px;
    font-weight: 500;
    color: var(--fg-muted);
    background: var(--card-bg);
    border-radius: var(--radius-small, 4px);
    padding: 4px 8px;
    cursor: pointer;
    border: 1px solid var(--border);
    white-space: nowrap;
    line-height: 1.3;
    flex-shrink: 0;
    transition: color 220ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .search-esc:hover {
    color: var(--fg);
    border-color: var(--primary);
  }

  .search-esc:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 1px;
  }

  .search-results {
    max-height: min(420px, 55vh);
    overflow-y: auto;
    overflow-x: hidden;
    padding: 8px;
  }

  .search-hint {
    padding: 28px 16px;
    text-align: center;
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 13.5px;
    color: var(--fg-muted);
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .search-hint strong {
    color: var(--fg);
  }

  .search-result {
    display: block;
    padding: 10px 12px;
    border-radius: var(--radius-small, 4px);
    border: 1px solid transparent;
    border-left: 3px solid transparent;
    cursor: pointer;
    text-decoration: none;
    transition: background-color 180ms cubic-bezier(0.16, 1, 0.3, 1),
      border-color 180ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .search-result:hover,
  .search-result.is-active {
    background: var(--surface-elevated);
    border-color: var(--border);
    border-left-color: var(--primary);
  }

  .search-result:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
  }

  .sr-title {
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-weight: 600;
    font-size: 14.5px;
    line-height: 1.35;
    color: var(--fg);
    margin-bottom: 4px;
    overflow-wrap: anywhere;
    word-break: break-word;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .search-result.is-active .sr-title,
  .search-result:hover .sr-title {
    color: var(--primary);
  }

  .sr-desc {
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 13px;
    color: var(--fg-muted);
    line-height: 1.45;
    overflow-wrap: anywhere;
    word-break: break-word;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-bottom: 8px;
  }

  .sr-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    font-size: 11px;
  }

  .sr-cat {
    padding: 2px 7px;
    border-radius: var(--radius-small, 4px);
    background: var(--primary-soft, rgba(230, 25, 25, 0.14));
    border: 1px solid var(--border);
    color: var(--primary);
    font-weight: 500;
  }

  .sr-tag {
    padding: 2px 7px;
    border-radius: var(--radius-small, 4px);
    background: var(--card-bg);
    border: 1px solid var(--border);
    color: var(--fg-muted);
  }

  .search-results :global(mark) {
    background: var(--primary-soft, rgba(230, 25, 25, 0.22));
    color: var(--fg);
    border-radius: 2px;
    padding: 0 2px;
  }

  .search-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 16px;
    padding: 10px 16px;
    border-top: 1px solid var(--border);
    background: var(--surface-elevated);
    font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
    font-size: 12px;
    color: var(--fg-muted);
  }

  .search-footer kbd {
    font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    font-size: 10.5px;
    background: var(--card-bg);
    color: var(--fg);
    border: 1px solid var(--border);
    border-radius: var(--radius-small, 4px);
    padding: 2px 5px;
    margin-right: 4px;
  }
</style>
