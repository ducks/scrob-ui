<script>
  import { onMount } from 'svelte';
  import { getRewindShare, publishRewindShare, revokeRewindShare } from './api.js';
  export let report;
  export let refreshReport;
  const year = Number(report.start.slice(0, 4));
  let share = null;
  let busy = false;
  let error = '';
  let copied = false;
  $: url = share?.enabled ? `${window.location.origin}/scrobservations/${share.token}` : '';

  async function check() {
    busy = true;
    error = '';
    try { share = await getRewindShare(year); }
    catch (e) { error = e.message; }
    finally { busy = false; }
  }
  async function change(refresh = false) {
    busy = true;
    error = '';
    copied = false;
    try {
      if (share.enabled && !refresh) share = await revokeRewindShare(year);
      else share = await publishRewindShare(year, refresh ? await refreshReport() : report);
    } catch (e) { error = e.message; }
    finally { busy = false; }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(url); copied = true; }
    catch { error = 'Could not copy automatically. Select and copy the link below.'; }
  }
  onMount(check);
</script>

<aside aria-label="Share Scrobservations">
  {#if share}
    <button role="switch" aria-checked={share.enabled} disabled={busy} on:click={() => change()}>
      Public link: {share.enabled ? 'on' : 'off'}
    </button>
    <p>Anyone with the link can read this snapshot. It only changes when you refresh it.
      Your profile privacy stays unchanged.</p>
    {#if share.enabled}
      <label>Public Scrobservations URL<input readonly value={url} on:focus={(event) => event.target.select()} /></label>
      <div class="actions">
        <button disabled={busy} on:click={copy}>{copied ? 'Copied' : 'Copy link'}</button>
        <button disabled={busy} on:click={() => change(true)}>Refresh snapshot</button>
      </div>
      <p>Snapshot saved {new Date(share.updated_at * 1000).toLocaleString()}.
        Switching off stops future access; it cannot erase copies someone already saved.</p>
    {/if}
  {:else if !busy}
    <button on:click={check}>Retry sharing settings</button>
  {/if}
  {#if busy}<p role="status">Updating sharing settings…</p>{/if}
  {#if error}<p role="alert">{error}</p>{/if}
</aside>

<style>
  aside { margin: 1.5rem 0; padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; }
  p { color: var(--text-secondary); font-size: .9rem; }
  label { display: block; font-size: .9rem; }
  input { display: block; width: 100%; box-sizing: border-box; margin: .5rem 0 1rem; padding: .75rem; background: var(--bg-primary); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 4px; }
  button { padding: .65rem 1rem; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-secondary); color: var(--text-primary); cursor: pointer; }
  button:disabled { opacity: .6; cursor: wait; }
  button:focus-visible, input:focus-visible { outline: 2px solid var(--text-primary); outline-offset: 3px; }
  .actions { display: flex; flex-wrap: wrap; gap: .75rem; }
</style>
