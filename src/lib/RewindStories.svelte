<script>
  export let report;
  const number = (value) => value.toLocaleString();
  const monthLabel = (month) => new Intl.DateTimeFormat(undefined, {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${month}-01T00:00:00Z`));
</script>

<section class="stories" aria-labelledby="stories-title">
  <h3 id="stories-title">A few chapters from your year</h3>
  <div class="story-grid">
    {#if report.comeback}
      <article class="story comeback" data-story="comeback">
        <p class="eyebrow">Long time no see</p>
        <h4>{report.comeback.artist}</h4>
        <p>You came back after <strong>{number(report.comeback.gap_days)} days</strong>.</p>
        <p class="detail">Last played {report.comeback.previous_date} · Back on {report.comeback.return_date}</p>
      </article>
    {/if}
    {#if report.one_day_obsession}
      <article class="story" data-story="obsession">
        <p class="eyebrow">One-day obsession</p>
        <h4>{report.one_day_obsession.artist}</h4>
        <p><strong>{number(report.one_day_obsession.plays)} plays</strong> in a single day.</p>
        <p class="detail">{report.one_day_obsession.date}</p>
      </article>
    {/if}
    {#if report.new_regular}
      <article class="story" data-story="regular">
        <p class="eyebrow">New regular</p>
        <h4>{report.new_regular.artist}</h4>
        <p>New to your Scrob history. Already on <strong>{number(report.new_regular.days)} different days</strong>.</p>
        <p class="detail">First recorded {report.new_regular.first_date} · {number(report.new_regular.plays)} plays</p>
      </article>
    {/if}
    {#if report.deep_dive}
      <article class="story" data-story="dive">
        <p class="eyebrow">Deep dive</p>
        <h4>{report.deep_dive.artist}</h4>
        <p>You explored <strong>{number(report.deep_dive.tracks)} distinct tracks</strong>.</p>
        <p class="detail">{number(report.deep_dive.plays)} plays across their music</p>
      </article>
    {/if}
    {#if report.artist_streak}
      <article class="story" data-story="streak">
        <p class="eyebrow">Always coming back</p>
        <h4>{report.artist_streak.artist}</h4>
        <p>Part of your day for <strong>{number(report.artist_streak.days)} days straight</strong>.</p>
        <p class="detail">{report.artist_streak.start} — {report.artist_streak.end}</p>
      </article>
    {/if}
  </div>
  {#if !report.comeback && !report.one_day_obsession && !report.new_regular && !report.deep_dive && !report.artist_streak}
    <p class="detail">Keep listening. Your stories will take shape as your history grows.</p>
  {/if}

  {#if report.monthly_eras?.length}
    <section class="eras" aria-labelledby="eras-title">
      <h3 id="eras-title">Your monthly eras</h3>
      <p class="detail">The artist you played most in each month, within this report's dates.</p>
      <ol class="month-grid">
        {#each report.monthly_eras as era}
          <li>
            <p class="eyebrow">{monthLabel(era.month)}</p>
            {#if era.artist !== null}
              <h4>{era.artist}</h4>
              <p class="detail">{number(era.plays)} {era.plays === 1 ? 'play' : 'plays'}</p>
            {:else}
              <p class="quiet">A quiet month</p>
              <p class="detail">No scrobbles</p>
            {/if}
          </li>
        {/each}
      </ol>
    </section>
  {/if}
  <details>
    <summary>How these stories are picked</summary>
    <p>All dates use UTC. “Long time no see” finds your longest gap of at least 30 calendar days before a return in this report, with at least three plays before that return. The earlier listen can fall before the report starts.</p>
    <p>“New regular” has no earlier plays in your Scrob history and appears on at least two days in this report. It describes your recorded history, not necessarily your first-ever listen.</p>
    <p>One-day obsession needs at least two plays; deep dive needs two distinct tracks; artist streaks need two consecutive days. Missing stories mean no listening qualified yet.</p>
    <p>Equal play counts in monthly eras use alphabetical artist order. Other ties prefer earlier dates where applicable, then artist name; new regular and deep dive use total plays before artist name.</p>
  </details>
</section>

<style>
  .stories { margin: 2.5rem 0; }
  h3 { margin: 0 0 1rem; font-size: 1.25rem; letter-spacing: -.02em; }
  .story-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
  .story { padding: 1.5rem; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; overflow-wrap: anywhere; }
  .comeback { grid-column: 1 / -1; border-left: 5px solid var(--accent-blue); }
  .eyebrow { font-size: .72rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; margin: 0 0 .75rem; }
  h4 { font-size: clamp(1.4rem, 3vw, 2rem); line-height: 1.2; letter-spacing: -.02em; margin: .75rem 0; }
  .comeback h4 { font-size: clamp(2rem, 4vw, 3rem); }
  p { margin: .6rem 0; }
  .detail { font-size: .85rem; color: var(--text-secondary); }
  .eras { margin-top: 2rem; }
  .month-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin: 1rem 0; padding: 0; list-style: none; }
  li { border-top: 2px solid var(--accent-blue); padding: 1rem; background: var(--bg-secondary); overflow-wrap: anywhere; }
  li h4 { font-size: 1.1rem; }
  .quiet { color: var(--text-secondary); font-style: italic; }
  details { margin-top: 1rem; font-size: .85rem; color: var(--text-secondary); }
  summary { cursor: pointer; }
  @media (max-width: 700px) { .story-grid { grid-template-columns: 1fr; } .month-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 380px) { .month-grid { grid-template-columns: 1fr; } }
</style>
