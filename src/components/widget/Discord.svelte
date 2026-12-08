<script>
  import { onMount } from 'svelte';
  import { DISCORD_USER_ID } from '../../config';

  let state = 'loading';
  let status = 'online';
  let username = 'rebiz';
  let displayName = '';
  let avatar = null;
  let customStatus = '';
  let activity = null;

  const statusColor = { online: '145', idle: '85', dnd: '25', offline: '0' };
  const statusLabel = { online: 'Online', idle: 'Idle', dnd: 'Do not disturb', offline: 'Offline' };

  onMount(() => {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 6000);
    (async () => {
      try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error?.message ?? 'Lanyard error');
        const d = json.data;
        status = d.discord_status ?? 'online';
        username = d.discord_user?.username ?? 'rebiz';
        displayName = d.discord_user?.global_name ?? d.discord_user?.display_name ?? '';
        if (d.discord_user?.avatar)
          avatar = `https://cdn.discordapp.com/avatars/${DISCORD_USER_ID}/${d.discord_user.avatar}.png?size=64`;
        customStatus = d.activities?.find(a => a.type === 4)?.state ?? '';
        activity = d.activities?.find(a => a.type !== 4) ?? null;
        state = 'live';
      } catch(err) {
        if (err.name === 'AbortError') return;
        state = 'offline';
      } finally {
        clearTimeout(tid);
      }
    })();
    return () => { clearTimeout(tid); controller.abort(); };
  });
</script>

<div class="card">
  <div class="widget-title" style="display:flex;align-items:center;justify-content:space-between;gap:8px">
    <span style="display:inline-flex;align-items:center;gap:6px">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z"/></svg>
      Discord
    </span>
    {#if state === 'offline'}
      <span class="dc-offline-badge">offline</span>
    {/if}
  </div>

  {#if state === 'loading'}
    <div class="dc-row" aria-hidden="true">
      <div class="dc-ava-wrap">
        <div class="dc-ava sk" style="flex-shrink:0"></div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;gap:5px">
        <div class="sk-line" style="width:62%"></div>
        <div class="sk-line" style="width:40%;height:9px"></div>
      </div>
    </div>
  {:else}
    <div class="dc-row dc-reveal">
      <div class="dc-ava-wrap">
        {#if avatar}
          <img class="dc-ava" src={avatar} alt="{username}'s Discord avatar" width="44" height="44" />
        {:else}
          <div class="dc-ava dc-ava-fallback" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z"/></svg>
          </div>
        {/if}
        <span
          class="dc-dot"
          role="img"
          style="background:{status === 'offline' ? 'var(--fg-muted)' : `oklch(0.65 0.18 ${statusColor[status] ?? 145})`}"
          title={statusLabel[status] ?? status}
          aria-label={statusLabel[status] ?? status}
        ></span>
      </div>
      <div style="min-width:0;flex:1">
        <div class="dc-name">{displayName || username}</div>
        <div class="dc-status">
          {#if customStatus}
            {customStatus}
          {:else if activity?.name}
            Playing {activity.name}
          {:else}
            {statusLabel[status] ?? status}
          {/if}
        </div>
      </div>
    </div>
    {#if activity?.type === 2 && activity.details}
      <div class="dc-spotify dc-reveal" style="animation-delay:60ms">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 10.5c2.5-.8 5.5-.5 8 .8M8.5 13.5c2-.6 4.5-.3 6.5.6"/></svg>
        <span style="font-size:11px;color:var(--fg-muted)">{activity.details} — {activity.state}</span>
      </div>
    {/if}
  {/if}
</div>

<style>
  .dc-reveal {
    animation: sk-reveal 180ms cubic-bezier(.4,0,.2,1) both;
  }
  .dc-offline-badge {
    font-size: 10px;
    line-height: 1;
    color: var(--fg-muted);
    font-family: var(--font-mono);
    background: var(--surface-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-small, 4px);
    padding: 3px 6px;
    flex-shrink: 0;
  }
</style>
