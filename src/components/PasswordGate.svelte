<script>
  import { onMount } from 'svelte';
  import CryptoJS from 'crypto-js';

  export let encryptedContent = '';
  export let hint = '';

  let password = '';
  let error = '';
  let phase = 'idle'; // idle | loading | shaking | success
  let showPw = false;
  let inputEl;
  let gateEl;
  let contentEl;

  onMount(() => {
    inputEl?.focus();
    const saved = sessionStorage.getItem('post-pw-' + window.location.pathname);
    if (saved) attemptUnlock(saved, true);
  });

  async function attemptUnlock(pwd, silent = false) {
    if (!pwd) { if (!silent) triggerShake('Enter a password.'); return; }
    phase = 'loading'; error = '';
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedContent, pwd);
      const plain = bytes.toString(CryptoJS.enc.Utf8);
      if (!plain || !plain.startsWith('MIZUKI-VERIFY:')) {
        sessionStorage.removeItem('post-pw-' + window.location.pathname);
        if (!silent) triggerShake('Wrong password — try again.');
        else phase = 'idle';
        return;
      }
      sessionStorage.setItem('post-pw-' + window.location.pathname, pwd);
      // success path
      phase = 'success';
      const html = plain.replace('MIZUKI-VERIFY:', '');
      // wait for success animation to play before injecting
      await sleep(560);
      if (contentEl) {
        contentEl.innerHTML = html;
        contentEl.querySelectorAll('script').forEach(old => {
          const s = document.createElement('script');
          s.textContent = old.textContent;
          old.replaceWith(s);
        });
        contentEl.classList.add('pw-content-in');
        contentEl.style.display = 'block';
      }
      await sleep(40);
      if (gateEl) gateEl.style.display = 'none';
    } catch {
      triggerShake('Decryption failed. Try again.');
    }
  }

  function triggerShake(msg) {
    error = msg; phase = 'shaking';
    setTimeout(() => { phase = 'idle'; }, 520);
  }

  function handleInput() {
    error = '';
    if (!password || phase === 'loading' || phase === 'success') return;
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedContent, password);
      const plain = bytes.toString(CryptoJS.enc.Utf8);
      if (plain && plain.startsWith('MIZUKI-VERIFY:')) {
        attemptUnlock(password, true);
      }
    } catch {
      // Ignore partial/invalid UTF-8 while typing
    }
  }

  function submit(e) { e.preventDefault(); attemptUnlock(password); }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
</script>

<!-- Gate -->
<div id="pw-gate" bind:this={gateEl} class="gate-scene">

  <div class="gate-card" class:phase-loading={phase === 'loading'} class:phase-success={phase === 'success'}>

    <!-- lock icon ring -->
    <div class="gate-lock-ring" class:unlocking={phase === 'success'}>
      <div class="gate-lock-icon">
        {#if phase === 'success'}
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><rect x="3" y="11" width="18" height="11"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>
        {:else}
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><rect x="3" y="11" width="18" height="11"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        {/if}
      </div>
    </div>

    <div class="gate-text">
      <h2 class="gate-title">Password Protected</h2>
      <p class="gate-desc">This post is encrypted. Enter the password to unlock it.</p>
    </div>

    {#if hint}
      <div class="gate-hint">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
        Hint: {hint}
      </div>
    {/if}

    <form class="gate-form" class:shake={phase === 'shaking'} on:submit={submit}>
      <div class="gate-input-wrap" class:has-error={!!error && phase !== 'loading'}>
        <input
          bind:this={inputEl}
          bind:value={password}
          on:input={handleInput}
          type={showPw ? 'text' : 'password'}
          placeholder="Type password to unlock..."
          class="gate-input"
          disabled={phase === 'loading' || phase === 'success'}
          autocomplete="off"
          spellcheck="false"
        />
        <button
          type="button"
          class="pw-toggle"
          aria-label={showPw ? 'Hide password' : 'Show password'}
          tabindex="-1"
          on:click={() => showPw = !showPw}
        >
          {#if showPw}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          {:else}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          {/if}
        </button>
      </div>

      {#if phase === 'loading' || phase === 'success'}
        <div class="gate-status" aria-live="polite">
          {#if phase === 'loading'}
            <span class="gate-spinner"></span>
            <span>Unlocking...</span>
          {:else}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            <span>Unlocked</span>
          {/if}
        </div>
      {/if}
    </form>

    {#if error && phase !== 'loading' && phase !== 'success'}
      <p class="gate-error">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        {error}
      </p>
    {/if}

  </div>
</div>

<!-- Revealed content injected here -->
<div id="pw-content" bind:this={contentEl} style="display:none"></div>

<style>
  /* ── Scene wrapper ──────────────────────────────────── */
  .gate-scene {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 48px 16px 64px;
    overflow: hidden;
  }

  /* ── Card ───────────────────────────────────────────── */
  .gate-card {
    position: relative; z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    width: 100%;
    max-width: 400px;
    padding: 36px 28px 28px;
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-large, 8px);
    text-align: center;
    animation: gate-in 300ms cubic-bezier(0.16, 1, 0.3, 1) both;
    transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms;
  }
  .gate-card.phase-success {
    transform: scale(0.96);
    opacity: 0;
    pointer-events: none;
  }

  @keyframes gate-in {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: none; }
  }

  /* ── Lock ring ──────────────────────────────────────── */
  .gate-lock-ring {
    width: 68px; height: 68px;
    border-radius: 50%;
    background: var(--primary-soft);
    border: 1px solid color-mix(in srgb, var(--primary) 35%, transparent);
    display: flex; align-items: center; justify-content: center;
    color: var(--primary);
    position: relative;
    transition: background 220ms, border-color 220ms;
  }
  .gate-lock-ring.unlocking {
    background: var(--btn-regular-bg);
    border-color: var(--primary);
    color: var(--primary);
  }

  .gate-lock-icon { display: flex; align-items: center; justify-content: center; }

  /* ── Text ───────────────────────────────────────────── */
  .gate-text { display: flex; flex-direction: column; gap: 6px; }
  .gate-title {
    font-family: var(--font-display); font-weight: 500;
    font-size: 22px; color: var(--fg-1); margin: 0; line-height: 1.15;
    letter-spacing: -0.02em;
  }
  .gate-desc { font-size: 13.5px; color: var(--fg-muted); line-height: 1.55; margin: 0; }

  /* ── Hint ───────────────────────────────────────────── */
  .gate-hint {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 11.5px; font-family: var(--font-mono); color: var(--fg-3);
    background: var(--btn-regular-bg);
    padding: 5px 12px; border-radius: var(--radius-pill, 9999px);
    border: 1px solid var(--border);
  }

  /* ── Form ───────────────────────────────────────────── */
  .gate-form {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .gate-form.shake { animation: shake 500ms cubic-bezier(.36,.07,.19,.97) both; }

  @keyframes shake {
    10%, 90%  { transform: translateX(-2px); }
    20%, 80%  { transform: translateX(4px); }
    30%, 50%, 70% { transform: translateX(-6px); }
    40%, 60%  { transform: translateX(6px); }
  }

  /* input row */
  .gate-input-wrap {
    position: relative;
    display: flex; align-items: center;
    border: 1px solid var(--border);
    border-radius: var(--radius-medium, 6px);
    background: var(--page-bg);
    transition: border-color 180ms;
    overflow: hidden;
  }
  .gate-input-wrap:focus-within {
    border-color: var(--primary);
    outline: 1px solid var(--primary);
  }
  .gate-input-wrap.has-error {
    border-color: var(--primary);
  }
  .gate-input {
    flex: 1;
    padding: 11px 14px;
    border: 0; outline: 0;
    background: transparent;
    color: var(--fg-1);
    font-family: var(--font-mono);
    font-size: 14px;
    letter-spacing: 0.04em;
  }
  .gate-input::placeholder { color: var(--fg-4); letter-spacing: 0; }
  .gate-input:disabled { opacity: 0.5; }

  .pw-toggle {
    padding: 0 12px;
    border: 0; background: none; cursor: pointer;
    color: var(--fg-3);
    display: flex; align-items: center;
    transition: color 120ms;
    flex-shrink: 0;
  }
  .pw-toggle:hover { color: var(--primary); }

  /* auto-unlock status */
  .gate-status {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 6px 12px;
    color: var(--primary);
    font-family: var(--font-sans); font-size: 13px; font-weight: 500;
  }

  /* loading spinner */
  .gate-spinner {
    width: 12px; height: 12px;
    border: 2px solid var(--primary-soft);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    flex-shrink: 0;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── Error line ─────────────────────────────────────── */
  .gate-error {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 12px; font-family: var(--font-mono); color: var(--primary);
    margin: 0;
    animation: err-in 200ms ease both;
  }
  @keyframes err-in {
    from { opacity: 0; transform: translateY(-4px); }
    to   { opacity: 1; transform: none; }
  }

  /* ── Content reveal animation ───────────────────────── */
  :global(.pw-content-in) {
    animation: content-reveal 400ms ease both;
  }
  @keyframes content-reveal {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: none; }
  }
</style>
