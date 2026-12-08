<script>
  import { onMount, onDestroy } from 'svelte';
  import RewindStories from './RewindStories.svelte';
  import RewindSharing from './RewindSharing.svelte';
  export let sharedToken = null;
  import { getListeningReport, getSharedRewind } from './api.js';
  import { activityBuckets, yearToDate, validateRange } from './report.js';

  const { start, end } = yearToDate();
  let report = null;
  let loading = false;
  let error = '';
  let controller;
  let requestId = 0;
  const number = (value) => value.toLocaleString();
  $: buckets = report ? activityBuckets(report.activity) : [];
  $: peak = Math.max(1, ...buckets.map((bucket) => bucket.count));
  $: lists = report ? [
    { title: 'Your artists', items: report.top_artists.map((item) => ({ name: item.name, detail: '', count: item.count })) },
    { title: 'On repeat', items: report.top_tracks.map((item) => ({ name: item.track, detail: item.artist, count: item.count })) },
    { title: 'Your albums', items: report.top_albums.map((item) => ({ name: item.album, detail: item.artist, count: item.count })) },
  ] : [];

  async function load() {
    controller?.abort();
    const id = ++requestId;
    error = validateRange(start, end);
    report = null;
    loading = false;
    if (error) return;
    controller = new AbortController();
    loading = true;
    try {
      const result = sharedToken
        ? await getSharedRewind(sharedToken, controller.signal)
        : await getListeningReport(start, end, controller.signal);
      if (id === requestId) report = result;
    } catch (e) {
      if (id === requestId && e.name !== 'AbortError') error = e.message;
    } finally {
      if (id === requestId) loading = false;
    }
  }

  async function refreshReport() {
    const range = yearToDate();
    const result = await getListeningReport(start, range.end);
    report = result;
    return result;
  }
  onMount(() => { load(); });
  onDestroy(() => { requestId++; controller?.abort(); });
</script>

<svelte:head>
  <title>Scrobservations · Scrob</title>
  {#if sharedToken}
    <meta name="robots" content="noindex, nofollow, noarchive" />
    <meta name="referrer" content="no-referrer" />
  {/if}
</svelte:head>

<section class="report" aria-labelledby="report-title">
  <div class="intro">
    <div>
      <p class="eyebrow">YOUR MUSIC, LOOKING BACK</p>
      <h2 id="report-title">Scrobservations</h2>
      <p>Now packed with more protein!</p>
      <p>{(report?.start || start).slice(0, 4)}{sharedToken ? " · A shared listening snapshot." : ""}</p>
    </div>

  </div>

  {#if loading}
    <p class="state" role="status">Looking back through your listening…</p>
  {:else if error}
    <div class="state error" role="alert"><p>{error}</p><button on:click={load}>Try again</button></div>
  {:else if report}
    {#if !sharedToken}<RewindSharing {report} {refreshReport} />{/if}
    <p class="period">{report.start} — {report.end} · UTC
      {#if report.end >= new Date(report.generated_at * 1000).toISOString().slice(0, 10)} · So far{/if}
    </p>
    {#if report.totals.plays === 0}
      <div class="state"><h3>A quiet chapter.</h3><p>No scrobbles yet this year. Your Scrobservations will grow as you listen.</p></div>
    {:else}
      <div class="hero">
        <p class="eyebrow">THE SOUNDTRACK TO YOUR DAYS</p>
        <div class="play-total">{number(report.totals.plays)}<span>plays. All yours.</span></div>
        {#if report.top_artists[0]}
          <p class="favorite"><strong>{report.top_artists[0].name}</strong> led the way with {number(report.top_artists[0].count)} plays.</p>
        {/if}
      </div>
      <dl class="metrics">
        <div><dt>Artists</dt><dd>{number(report.totals.artists)}</dd></div>
        <div><dt>Distinct tracks</dt><dd>{number(report.totals.tracks)}</dd></div>
        <div><dt>Active days</dt><dd>{number(report.totals.active_days)}</dd></div>
        <div><dt>Recorded minutes</dt><dd>{number(Math.floor(report.totals.recorded_seconds / 60))}</dd></div>
      </dl>
      <p class="coverage">Duration recorded for {number(report.totals.plays_with_duration)} of {number(report.totals.plays)} plays. Minutes reflect submitted track durations, not measured listening time.</p>

      <RewindStories {report} />

      <div class="highlights">
        {#if report.longest_streak}
          <section class="highlight">
            <p class="eyebrow">KEPT THE MUSIC GOING</p>
            <h3>{number(report.longest_streak.days)} {report.longest_streak.days === 1 ? 'day' : 'days'} in a row</h3>
            <p>Your longest listening streak.</p>
            <p class="detail">{report.longest_streak.start} — {report.longest_streak.end}</p>
          </section>
        {/if}
        {#if report.busiest_day}
          <section class="highlight">
            <p class="eyebrow">TURNED IT UP</p>
            <h3>{number(report.busiest_day.count)} plays in one day</h3>
            <p>Your busiest listening day.</p>
            <p class="detail">{report.busiest_day.date}</p>
          </section>
        {/if}
      </div>
      {#if report.artist_days?.length}
        <section class="regulars ranking" aria-labelledby="regulars-title">
          <h3 id="regulars-title">The artists you kept coming back to</h3>
          <p>Ranked by distinct calendar days listened. One play or a hundred counts as one day.</p>
          <ol>{#each report.artist_days as artist, index}
            <li><span class="rank" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div class="music"><strong>{artist.name}</strong><span>{number(artist.plays)} plays</span></div><span class="count">{number(artist.days)}<small>{artist.days === 1 ? 'day' : 'days'}</small></span></li>
          {/each}</ol>
        </section>
      {/if}
      <p class="coverage">Daily totals and streaks use UTC and stay within this report's dates. Tied streaks and busiest days show the earliest occurrence.</p>

      <section class="timeline" aria-labelledby="activity-title">
        <div class="section-heading"><h3 id="activity-title">Your listening rhythm</h3><span>{report.activity.length > 31 ? 'Monthly' : 'Daily'} plays</span></div>
        <div class="bars" aria-hidden="true">
          {#each buckets as bucket}
            <div class="bar-column" title={`${bucket.date}: ${number(bucket.count)} plays`}>
              <div class="bar" style:height={`${(bucket.count / peak) * 100}%`}></div>
            </div>
          {/each}
        </div>
        <div class="axis"><span>{buckets[0]?.date}</span><span>{buckets.at(-1)?.date}</span></div>
        <details><summary>View activity counts</summary>
          <div class="table-scroll"><table><caption>Plays by {report.activity.length > 31 ? 'month (within selected dates)' : 'day'} in UTC</caption><thead><tr><th scope="col">Date</th><th scope="col">Plays</th></tr></thead><tbody>
            {#each buckets as bucket}<tr><th scope="row">{bucket.date}</th><td>{number(bucket.count)}</td></tr>{/each}
          </tbody></table></div>
        </details>
      </section>

      <div class="rankings">
        {#each lists as list}
          <section class="ranking"><h3>{list.title}</h3>
            {#if list.items.length === 0}<p>No album information recorded.</p>{:else}
              <ol>{#each list.items as item, index}
                <li><span class="rank" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div class="music"><strong>{item.name}</strong>{#if item.detail}<span>{item.detail}</span>{/if}</div><span class="count">{number(item.count)}<small>plays</small></span></li>
              {/each}</ol>
            {/if}
          </section>
        {/each}
      </div>
      <p class="footnote">Your history, as recorded by Scrob. Rankings use exact artist and track names. Only you can access this report.</p>
    {/if}
  {/if}
</section>

<style>
  .report { max-width: 1160px; margin: auto; }
  .intro, .section-heading { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  .eyebrow { font-size: .72rem; font-weight: 700; letter-spacing: .16em; }
  h2 { font-size: clamp(2rem, 8vw, 5.5rem); line-height: 1; letter-spacing: -.06em; margin: .5rem 0 1rem; }
  .intro p:last-child, .coverage, .period, .footnote { color: var(--text-secondary); }
  .period { font-size: .85rem; }
  .hero { padding: clamp(1.5rem, 4vw, 3rem); border-radius: 16px; background: var(--text-primary); color: var(--bg-primary); overflow-wrap: anywhere; }
  .play-total { font-size: clamp(3.5rem, 10vw, 7rem); font-weight: 800; line-height: 1.05; letter-spacing: -.06em; margin: 1.5rem 0; }
  .play-total span { display: block; font-size: clamp(1.5rem, 4vw, 2.8rem); letter-spacing: -.03em; }
  .favorite { font-size: 1.1rem; max-width: 42rem; }
  .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 1.5rem 0 .5rem; }
  .metrics div { display: flex; flex-direction: column-reverse; padding: 1rem; border-bottom: 2px solid var(--border-color); }
  dt { font-size: .85rem; color: var(--text-secondary); } dd { margin: 0; font-size: clamp(1.6rem, 4vw, 2.5rem); font-weight: 700; }
  .coverage, .footnote { font-size: .8rem; }
  .highlights { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin: 2rem 0 1rem; }
  .highlight { padding: 1.5rem; border-radius: 12px; background: var(--bg-tertiary); }
  .highlight h3 { font-size: clamp(1.4rem, 3vw, 2rem); margin: .75rem 0; }
  .highlight p { margin: .5rem 0; }
  .detail, .regulars > p { color: var(--text-secondary); font-size: .85rem; }
  .regulars { margin: 1rem 0; }
  .regulars ol { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 2rem; }
  @media (max-width: 600px) { .highlights, .regulars ol { grid-template-columns: 1fr; } }
  .timeline { margin: 2rem 0; padding: 1.5rem; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; }
  h3 { margin: 0 0 1rem; font-size: 1.25rem; letter-spacing: -.02em; }
  .section-heading span { font-size: .8rem; color: var(--text-secondary); }
  .bars { display: flex; gap: 4px; height: 150px; align-items: end; margin-top: 1rem; border-bottom: 1px solid var(--border-color); }
  .bar-column { flex: 1; height: 100%; display: flex; align-items: end; min-width: 0; }
  .bar { width: 100%; background: var(--accent-blue); border-radius: 3px 3px 0 0; }
  .axis { display: flex; justify-content: space-between; font-size: .75rem; color: var(--text-secondary); margin: .5rem 0 1rem; }
  summary { cursor: pointer; font-size: .85rem; } .table-scroll { max-height: 280px; overflow: auto; }
  table { width: 100%; border-collapse: collapse; margin-top: 1rem; text-align: left; font-size: .85rem; } th, td { padding: .4rem; border-bottom: 1px solid var(--border-color); } caption { text-align: left; }
  .rankings { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; }
  .ranking { min-width: 0; background: var(--bg-secondary); padding: 1.25rem; border-radius: 12px; border: 1px solid var(--border-color); }
  ol { margin: 0; padding: 0; list-style: none; } li { display: flex; align-items: center; gap: .75rem; padding: .9rem 0; border-top: 1px solid var(--border-color); }
  .rank { color: var(--text-tertiary); font-size: .75rem; font-variant-numeric: tabular-nums; }
  .music { flex: 1; min-width: 0; overflow-wrap: anywhere; } .music strong { font-size: .9rem; } .music span { display: block; color: var(--text-secondary); font-size: .8rem; }
  .count { text-align: right; font-weight: 600; font-size: .85rem; } small { display: block; font-weight: normal; font-size: .7rem; color: var(--text-secondary); }
  .state { padding: 3rem 1rem; text-align: center; border: 1px solid var(--border-color); border-radius: 12px; } .error { color: var(--error-text); background: var(--error-bg); }
  .footnote { margin-top: 2rem; }
  @media (max-width: 800px) { .rankings { grid-template-columns: 1fr; } .metrics { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 520px) { .intro { align-items: start; flex-direction: column; } .timeline { padding: 1rem; } }
</style>
