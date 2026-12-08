<script>
  import { onMount } from 'svelte';
  import Login from './lib/Login.svelte';
  import PublicProfile from './lib/PublicProfile.svelte';
  import RecentScrobbles from './lib/RecentScrobbles.svelte';
  import ListeningReport from './lib/ListeningReport.svelte';
  import TopStats from './lib/TopStats.svelte';
  import ThemeToggle from './lib/ThemeToggle.svelte';
  import { auth } from './lib/auth.js';
  import { theme } from './lib/theme.js';

  let currentView = 'recent';
  let route = { type: 'home' };

  onMount(() => {
    theme.init();
    updateRoute();
    // Listen for navigation events
    window.addEventListener('popstate', updateRoute);
    return () => window.removeEventListener('popstate', updateRoute);
  });

  function updateRoute() {
    const path = window.location.pathname;

    const shared = path.match(/^\/rewind\/([a-f0-9]{64})\/?$/);
    if (shared) {
      route = { type: 'rewind', token: shared[1] };
      return;
    }

    // Check if viewing a public profile (/username or /users/username)
    const match = path.match(/^\/(?:users\/)?([^\/]+)$/);
    if (match && match[1] !== '') {
      route = { type: 'profile', username: match[1] };
    } else {
      route = { type: 'home' };
    }
  }

  function handleLogin(event) {
    const { token, username } = event.detail;
    auth.login(token, username);
    currentView = 'recent';
    // Navigate to home after login
    window.history.pushState({}, '', '/');
    updateRoute();
  }

  function handleLogout() {
    auth.logout();
    currentView = 'recent';
    window.history.pushState({}, '', '/');
    updateRoute();
  }
</script>

{#if route.type === 'rewind'}
  <main>
    <header><div class="header-content"><a href="/">Scrob</a><ThemeToggle /></div></header>
    <div class="content">{#key route.token}<ListeningReport sharedToken={route.token} />{/key}</div>
  </main>
{:else if route.type === 'profile'}
  <PublicProfile username={route.username} />
{:else if $auth.isAuthenticated}
  <main>
    <header>
      <div class="header-content">
        <div>
          <h1>Scrob</h1>
          <p class="tagline">Your personal scrobble tracker</p>
        </div>
        <div class="user-info">
          <span class="username">{$auth.username}</span>
          <ThemeToggle />
          <button class="logout-btn" on:click={handleLogout}>Log Out</button>
        </div>
      </div>

      <nav aria-label="Your listening">
        <button
          class:active={currentView === 'recent'}
          aria-current={currentView === 'recent' ? 'page' : undefined}
          on:click={() => currentView = 'recent'}
        >
          Recent
        </button>
        <button
          class:active={currentView === 'stats'}
          aria-current={currentView === 'stats' ? 'page' : undefined}
          on:click={() => currentView = 'stats'}
        >
          Stats
        </button>
        <button
          class:active={currentView === 'report'}
          aria-current={currentView === 'report' ? 'page' : undefined}
          on:click={() => currentView = 'report'}
        >Scrobservations</button>
      </nav>
    </header>

    <div class="content">
      {#if currentView === 'recent'}
        <RecentScrobbles />
      {:else if currentView === 'report'}
        <ListeningReport />
      {:else}
        <TopStats />
      {/if}
    </div>
  </main>
{:else}
  <Login on:login={handleLogin} />
{/if}

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background: var(--bg-primary);
  }

  main {
    min-height: 100vh;
  }

  header {
    background: var(--header-bg);
    color: var(--header-text);
    padding: 2rem;
    border-bottom: 2px solid var(--border-color);
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
  }

  h1 {
    margin: 0;
    font-size: 2.5rem;
    font-weight: 700;
    color: var(--header-text);
  }


  .tagline {
    margin: 0.5rem 0 0;
    opacity: 0.9;
    font-size: 1.1rem;
    color: var(--header-text);
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .username {
    font-weight: 500;
    font-size: 1rem;
    color: var(--header-text);
  }

  .logout-btn {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    font-weight: 500;
    background: rgba(251, 241, 199, 0.1);
    color: var(--header-text);
    border: 1px solid rgba(251, 241, 199, 0.3);
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .logout-btn:hover {
    background: rgba(251, 241, 199, 0.2);
    border-color: rgba(251, 241, 199, 0.5);
  }

  nav {
    display: flex;
    gap: 1rem;
    justify-content: center;
  }

  nav button {
    padding: 0.75rem 2rem;
    font-size: 1rem;
    font-weight: 500;
    border: 2px solid rgba(251, 241, 199, 0.3);
    background: rgba(251, 241, 199, 0.1);
    color: var(--header-text);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
  }

  nav button:hover {
    background: rgba(251, 241, 199, 0.2);
    border-color: rgba(251, 241, 199, 0.5);
  }

  nav button.active {
    background: var(--header-text);
    color: var(--header-bg);
    border-color: var(--header-text);
  }

  .content {
    padding: 2rem clamp(1rem, 4vw, 3rem);
  }
  @media (max-width: 600px) {
    header { padding: 1.25rem 1rem; }
    .header-content { flex-wrap: wrap; gap: 1rem; }
    .user-info { flex-wrap: wrap; gap: .75rem; }
    nav { gap: .5rem; flex-wrap: wrap; }
    nav button { padding: .65rem 1rem; flex: 1; }
  }
</style>
