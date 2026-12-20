import { useEffect, useRef, useState } from 'react'
import './App.css'

const RELEASES_URL = 'https://github.com/CodeWithAi-Beep/Vitals/releases/latest'
const APP_REPO_URL = 'https://github.com/CodeWithAi-Beep/Vitals'
const INSTALLER_URL = './assets/Vitals-1.9.0-Setup.exe'
const CHECKSUM_URL = './assets/Vitals-1.9.0-Setup.exe.sha256'

const modules = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: '▦',
    label: 'A clear view, at a glance',
    summary: 'Live system health, resource trends, and useful next steps in one calm home screen.',
    details: 'See CPU, GPU, memory, and disk activity; switch the live chart between resources; review top memory users; and jump to quick actions or practical suggestions.',
    tags: ['Live CPU · GPU · memory · disk', 'Health score', 'Quick actions'],
  },
  {
    id: 'memory',
    name: 'Memory',
    icon: '▤',
    label: 'Know what is using RAM',
    summary: 'Review memory by app before you decide whether anything should close.',
    details: 'Group running processes by app, search the list, inspect an app’s process X-ray, executable path, publisher, and window, then end a selected app only after confirmation.',
    tags: ['App-level RAM use', 'Process X-ray', 'Confirm before ending'],
  },
  {
    id: 'services',
    name: 'Services',
    icon: '◇',
    label: 'Understand background services',
    summary: 'Get safety guidance before stopping a service, with critical and unknown services protected.',
    details: 'Search and review service status, memory use, and guidance. Choose whether a stopped service should also stay stopped at boot; restore defaults or use History to reverse eligible changes.',
    tags: ['Safety guidance', 'Protected services', 'Reversible changes'],
  },
  {
    id: 'startup',
    name: 'Startup',
    icon: '↥',
    label: 'Choose what starts with Windows',
    summary: 'See the apps enabled at sign-in and turn off only what you do not need.',
    details: 'Review each app and its startup source. Disabling startup does not uninstall the app; you can switch it back on later, and eligible changes appear in the Undo Center.',
    tags: ['Startup source shown', 'Nothing uninstalled', 'Undo available'],
  },
  {
    id: 'cleanup',
    name: 'Cleanup',
    icon: '✳',
    label: 'Measure first. Select for yourself.',
    summary: 'Everyday and optional Deep clean keep cleanup choices visible and specific.',
    details: 'Review measured temporary files, browser and app caches, logs, developer caches, and other disposable data. Deep clean expands into individual apps, browsers, vendors, folders, or profiles with a size and folder detail for each. Deep-clean categories start unchecked; nothing is removed before confirmation.',
    tags: ['Everyday / Deep clean', 'Per-item selection', 'Crash dumps opt-in'],
  },
  {
    id: 'optimize',
    name: 'Optimize',
    icon: '⌁',
    label: 'Focused Windows actions',
    summary: 'A small set of understandable options instead of mystery “speed-up” switches.',
    details: 'Choose Power saver, Balanced, or High performance. Other focused actions include releasing memory held by idle apps, restarting Explorer, flushing DNS, and controlling whether Vitals starts with Windows.',
    tags: ['Power plans', 'Explorer & DNS actions', 'Startup setting'],
  },
  {
    id: 'gaming',
    name: 'Gaming',
    icon: '⌘',
    label: 'A session—not a permanent tweak',
    summary: 'Check game readiness, choose a boost, then return Windows to its original settings.',
    details: 'See CPU, GPU, memory, latency, and available temperature readings; detect supported games; check which GPU is rendering; review a pre-flight checklist; and park selected apps in Windows efficiency mode instead of closing them. End session restores the saved settings and parked apps. Vitals also recovers an interrupted boost on next launch.',
    tags: ['Game detection', 'Right-GPU check', 'Session restore'],
  },
  {
    id: 'pulse',
    name: 'Pulse',
    icon: '◉',
    label: 'A read-only whole-PC check',
    summary: 'A 0–100 score, a calm grade, and measured findings with an explanation.',
    details: 'Checks memory, processor, storage space and activity, temperatures, startup, services, stability, protection, updates and restart, network, and battery when present. Findings explain what helps, what to avoid (including registry cleaners, “RAM boosters,” and disabling protection or the page file), and how confident the check is. A plain-text support report is saved locally for you to review.',
    tags: ['0–100 score', 'Measured checklist', 'Read-only'],
  },
  {
    id: 'history',
    name: 'History',
    icon: '↶',
    label: 'Keep a local record',
    summary: 'A timeline brings together Vitals changes and useful Windows reliability history.',
    details: 'Review changes to startup apps, services, and scheduled tasks; recent crashes, hangs, service failures, boot sessions, and updates; plus the Undo Center. Restore actions are checked against Windows, and unknown timings are shown as not recorded rather than guessed.',
    tags: ['Local timeline', '14-day reliability', 'Verified restore'],
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: '⚙',
    label: 'Make Vitals feel like yours',
    summary: 'Appearance, access, startup behavior, updates, and recent session details together.',
    details: 'Choose System, Light, or Dark plus one of six accents: Sky, Cobalt, Lilac, Amber, Sage, or Steel. Manage start-with-Windows and notification-area options, see why administrator access may be requested, check for updates when you choose, and read release notes inside the app.',
    tags: ['System / light / dark', 'Six accents', 'Manual update check'],
  },
  {
    id: 'antivirus',
    name: 'Antivirus',
    icon: '⬡',
    label: 'Vitals Shield works with Windows protection',
    summary: 'An at-a-glance view and practical scans, using the system’s own protection engine.',
    details: 'Check live protection status and interactive shields; run quick, full, or folder scans; review read-only deep checks, one unified scan report, and detections; and see background install checks and break-in watch. Vitals does not replace Windows protection; any action needing administrator access says so clearly.',
    tags: ['Quick · full · folder scan', 'Read-only checks', 'System protection engine'],
  },
] as const

type SitePage = 'overview' | 'features' | 'pulse' | 'gaming' | 'safety'

const pageTitles: Record<SitePage, string> = {
  overview: 'Overview',
  features: 'Features',
  pulse: 'System Pulse',
  gaming: 'Gaming',
  safety: 'Safety',
}

const navigation: [SitePage, string][] = [
  ['overview', 'Overview'],
  ['features', 'Features'],
  ['pulse', 'System Pulse'],
  ['gaming', 'Gaming'],
  ['safety', 'Safety'],
]

function getPageFromHash(): SitePage {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase()
  switch (hash) {
    case 'features': return 'features'
    case 'pulse': return 'pulse'
    case 'gaming': return 'gaming'
    case 'safety': return 'safety'
    default:
      return 'overview'
  }
}

function getPageForModule(moduleId: string): SitePage {
  switch (moduleId) {
    case 'dashboard': return 'overview'
    case 'pulse': return 'pulse'
    case 'gaming': return 'gaming'
    case 'antivirus': return 'safety'
    default: return 'features'
  }
}

const safetyItems = [
  {
    icon: '01',
    title: 'Nothing happens silently',
    body: 'Review the item, choose the action, and confirm it. Vitals starts without administrator privileges and asks Windows for elevation only when a specific change needs it.',
  },
  {
    icon: '02',
    title: 'Read-only means read-only',
    body: 'System Pulse measures and explains. Antivirus deep checks inspect protection. Neither changes settings as a side effect of a check.',
  },
  {
    icon: '03',
    title: 'Cleanup stays scoped',
    body: 'Deep cleanup targets disposable temp, cache, log, update, and crash-cache folders. Personal documents, downloads, saves, sign-ins, and settings are not cleanup targets; Windows crash dumps remain opt-in.',
  },
  {
    icon: '04',
    title: 'Gaming settings come back',
    body: 'Boost changes are session-scoped. End the session or exit Vitals to restore them; after a crash or power loss, Vitals checks for an unfinished session at next launch.',
  },
  {
    icon: '05',
    title: 'Your history stays yours',
    body: 'Settings, history, and support reports are stored on this PC. Reports are plain text for you to inspect; Vitals does not upload them.',
  },
  {
    icon: '06',
    title: 'Updates are your choice',
    body: 'Vitals checks for an update only when you ask. Downloaded setup files are checked against their SHA-256 checksum before the update runs.',
  },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activePage, setActivePage] = useState<SitePage>(getPageFromHash)
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light')
  const [paletteQuery, setPaletteQuery] = useState('')
  const paletteRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const handlePageHistory = () => {
      setActivePage(getPageFromHash())
      setMenuOpen(false)
      window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', handlePageHistory)
    return () => window.removeEventListener('hashchange', handlePageHistory)
  }, [])

  useEffect(() => {
    document.title = activePage === 'overview'
      ? 'Vitals — Smart PC Care'
      : `${pageTitles[activePage]} — Vitals`
  }, [activePage])

  const openPalette = () => {
    setPaletteQuery('')
    if (!paletteRef.current?.open) paletteRef.current?.showModal()
  }

  const navigateToPage = (page: SitePage) => {
    setActivePage(page)
    setMenuOpen(false)
    if (paletteRef.current?.open) paletteRef.current.close()
    if (window.location.hash !== `#/${page}`) window.location.hash = `/${page}`
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openPalette()
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const visibleModules = modules.filter((module) =>
    `${module.name} ${module.label} ${module.summary} ${module.details} ${module.tags.join(' ')}`
      .toLowerCase()
      .includes(paletteQuery.toLowerCase()),
  )

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header">
        <a className="brand" href="#/overview" aria-label="Vitals home" onClick={(event) => { event.preventDefault(); navigateToPage('overview') }}>
          <img src="./assets/app-icon.png" alt="" width="38" height="38" />
          <span>Vitals</span>
          <span className="brand-version">1.9</span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav id="primary-navigation" className={`primary-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {navigation.map(([page, title]) => (
            <a
              key={page}
              className={activePage === page ? 'is-active' : ''}
              href={`#/${page}`}
              aria-current={activePage === page ? 'page' : undefined}
              onClick={(event) => { event.preventDefault(); navigateToPage(page) }}
            >
              {title}
            </a>
          ))}
        </nav>

        <a className="header-download" href={INSTALLER_URL} download>
          <span>Download</span>
          <span aria-hidden="true">↓</span>
        </a>
      </header>

      <main id="main-content">
        <div className={`page-view page-${activePage}`} key={activePage}>
        {activePage === 'overview' && (
        <>
        <section className="hero-section page-width" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> VITALS 1.9.0 <span className="eyebrow-divider">/</span> SMART PC CARE</div>
            <h1 id="hero-title">A clearer view<br />of <em>your PC.</em></h1>
            <p className="hero-lede">
              Understand what is happening, see what a change will do, and choose for yourself.
              Everyday PC care, without the noise or mystery fixes.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href={INSTALLER_URL} download>
                <span>Download Vitals 1.9.0</span>
                <span className="button-arrow" aria-hidden="true">↓</span>
              </a>
              <a className="button button-secondary" href="#/features" onClick={(event) => { event.preventDefault(); navigateToPage('features') }}>
                Explore the features <span aria-hidden="true">↘</span>
              </a>
            </div>
            <div className="hero-meta">
              <span><i className="status-dot" /> For Windows 10 &amp; 11</span>
              <span>Free · per-user setup</span>
              <span>No separate runtime download</span>
            </div>
          </div>

          <div className="preview-wrap" aria-label="Illustrative Vitals dashboard preview">
            <div className="preview-caption">
              <span><i className="status-dot" /> THE VITALS DESKTOP</span>
              <button
                className="theme-toggle"
                type="button"
                aria-label={`Switch app preview to ${previewTheme === 'light' ? 'dark' : 'light'} theme`}
                aria-pressed={previewTheme === 'dark'}
                onClick={() => setPreviewTheme((theme) => theme === 'light' ? 'dark' : 'light')}
              >
                <span aria-hidden="true">{previewTheme === 'light' ? '◐' : '◑'}</span>
                {previewTheme === 'light' ? 'Light' : 'Dark'} preview
              </button>
            </div>
            <div className="app-window" data-theme={previewTheme}>
              <aside className="app-rail" aria-label="Illustrated app navigation">
                <div className="rail-brand"><img src="./assets/app-icon.png" alt="" /><span>Vitals</span></div>
                <div className="rail-separator" />
                  <a className="rail-link selected" href="#/overview" aria-label="Dashboard"><span>▦</span><b>Dashboard</b></a>
                  <a className="rail-link" href="#/features" aria-label="Memory"><span>▤</span><b>Memory</b></a>
                  <a className="rail-link" href="#/features" aria-label="Services"><span>◇</span><b>Services</b></a>
                  <a className="rail-link" href="#/features" aria-label="Startup"><span>↥</span><b>Startup</b></a>
                  <a className="rail-link" href="#/features" aria-label="Cleanup"><span>✳</span><b>Cleanup</b></a>
                  <a className="rail-link" href="#/features" aria-label="Optimize"><span>⌁</span><b>Optimize</b></a>
                  <a className="rail-link" href="#/gaming" aria-label="Gaming"><span>⌘</span><b>Gaming</b></a>
                  <a className="rail-link" href="#/pulse" aria-label="System Pulse"><span>◉</span><b>Pulse</b></a>
                  <a className="rail-link" href="#/features" aria-label="History"><span>↶</span><b>History</b></a>
                  <a className="rail-link" href="#/safety" aria-label="Antivirus"><span>⬡</span><b>Antivirus</b></a>
                <div className="rail-spacer" />
                <a className="rail-link settings-link" href="#/features" aria-label="Settings"><span>⚙</span><b>Settings</b></a>
              </aside>

              <div className="app-content">
                <div className="app-topbar">
                  <div className="app-page-title">
                    <strong>Dashboard</strong>
                    <span><i /> Live view of your system</span>
                  </div>
                  <button className="app-search" type="button" onClick={openPalette} aria-label="Open page and action search">
                    <span>⌕</span>
                    <span className="search-placeholder">Search pages and actions...</span>
                    <kbd>Ctrl K</kbd>
                  </button>
                  <div className="window-buttons" aria-hidden="true"><i /><i /></div>
                </div>

                <div className="app-dashboard">
                  <div className="dashboard-welcome">
                    <div><small>SYSTEM HEALTH</small><strong>A calm view of what’s running.</strong></div>
                    <span className="sample-chip">Illustrative readings</span>
                  </div>
                  <div className="dashboard-grid">
                    <article className="app-card health-card">
                      <div className="card-kicker"><span className="accent-stroke" /> SYSTEM PULSE</div>
                      <div className="health-visual">
                        <div className="health-ring"><span>—<small> / 100</small></span></div>
                      </div>
                      <strong>Run a read-only check</strong>
                      <small>See what was checked and why it matters.</small>
                      <a href="#/pulse" onClick={(event) => { event.preventDefault(); navigateToPage('pulse') }}>Explore Pulse <span aria-hidden="true">↗</span></a>
                    </article>
                    <article className="app-card resource-card">
                      <div className="card-title-row"><div><small>RESOURCE ACTIVITY</small><strong>Live system view</strong></div><span className="mini-pill">CPU</span></div>
                      <div className="resource-chart" aria-hidden="true">
                        <div className="chart-lines"><i /><i /><i /></div>
                        <svg viewBox="0 0 420 110" preserveAspectRatio="none">
                          <path className="chart-area" d="M0 86 C32 82 35 48 68 58 S112 82 142 55 S190 70 220 44 S274 58 300 35 S352 54 380 20 S405 28 420 15 L420 110 L0 110Z" />
                          <path className="chart-line" d="M0 86 C32 82 35 48 68 58 S112 82 142 55 S190 70 220 44 S274 58 300 35 S352 54 380 20 S405 28 420 15" />
                        </svg>
                      </div>
                      <div className="chart-legend"><span><i /> CPU</span><span><i /> Memory</span><span><i /> GPU</span></div>
                      <p>Illustrative interface · live readings vary by PC</p>
                    </article>
                    <article className="app-card quick-card">
                      <div className="card-title-row"><div><small>QUICK ACTIONS</small><strong>Useful next steps</strong></div><span className="quick-icon">⌁</span></div>
                      <a href="#/features" onClick={(event) => { event.preventDefault(); navigateToPage('features') }}><span className="action-icon">✳</span><span><b>Review cleanup</b><small>Measure before removing</small></span><i>↗</i></a>
                      <a href="#/gaming" onClick={(event) => { event.preventDefault(); navigateToPage('gaming') }}><span className="action-icon">⌘</span><span><b>Check game readiness</b><small>See a reversible session</small></span><i>↗</i></a>
                    </article>
                    <article className="app-card memory-card">
                      <div className="card-title-row"><div><small>MEMORY</small><strong>By running app</strong></div><span className="mini-pill">View</span></div>
                      <div className="memory-bars" aria-hidden="true"><i /><i /><i /><i /></div>
                      <div className="memory-list"><span>Apps grouped by usage</span><b>App X-ray <i>↗</i></b></div>
                    </article>
                  </div>
                  <div className="app-footnote"><span><i className="status-dot" /> The check is read-only</span><span>Nothing changes until you choose it.</span></div>
                </div>
              </div>
            </div>
            <p className="preview-note">Interface preview for illustration. Live readings and available sensors depend on the PC.</p>
          </div>
        </section>

        <section className="trust-strip page-width" aria-label="Vitals essentials">
          <div><span className="trust-icon">◷</span><span><b>Windows 10 &amp; 11</b><small>1809 or later</small></span></div>
          <div><span className="trust-icon">⌂</span><span><b>Local by design</b><small>Reports stay on your PC</small></span></div>
          <div><span className="trust-icon">✓</span><span><b>Choice before change</b><small>Review and confirm</small></span></div>
          <div><span className="trust-icon">↶</span><span><b>Undo what can be undone</b><small>Restore checks against Windows</small></span></div>
        </section>
        </>
        )}

        {activePage === 'features' && (
        <>
        <section className="intro-section page-width" id="overview">
          <div className="section-heading">
            <span className="section-kicker">THE 1.9.0 REFRESH</span>
            <h2>Soft UI. Solid information.</h2>
          </div>
          <p>
            Vitals 1.9 brings a cleaner soft-UI design to the whole app: a quiet light or dark canvas,
            gently raised cards, recessed rows, and a floating navigation pill. The long search bar
            opens a Ctrl+K command palette, so every page and action is close at hand.
          </p>
          <div className="approach-pills">
            <span><i /> Light and dark themes</span>
            <span><i /> Floating navigation</span>
            <span><i /> Search with Ctrl+K</span>
            <span><i /> Compact, resizable window</span>
          </div>
        </section>

        <section className="feature-section" id="features" aria-labelledby="features-title">
          <div className="section-heading page-width">
            <div><span className="section-kicker">INSIDE VITALS</span><h2 id="features-title">Every page, with a purpose.</h2></div>
            <p>Eleven focused tools for understanding your PC and making deliberate changes.</p>
          </div>
          <div className="module-grid page-width">
            {modules.map((module, index) => (
              <article className="module-card" id={`module-${module.id}`} key={module.id}>
                <div className="module-topline">
                  <span className="module-icon" aria-hidden="true">{module.icon}</span>
                  <span className="module-index">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <span className="module-label">{module.label}</span>
                <h3>{module.name}</h3>
                <p className="module-summary">{module.summary}</p>
                <p className="module-details">{module.details}</p>
                <ul className="module-tags">
                  {module.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>
        </>
        )}

        {activePage === 'pulse' && (
        <>
        <section className="pulse-section page-width" id="pulse" aria-labelledby="pulse-title">
          <div className="pulse-copy">
            <span className="section-kicker">SYSTEM PULSE</span>
            <h2 id="pulse-title">A useful check.<br /><em>Not a list of alarms.</em></h2>
            <p>
              Pulse takes a read-only look across the PC, then separates what is healthy from what
              might deserve attention. Each finding includes measured detail, a sensible next step,
              what to avoid, and how confident the check is.
            </p>
            <ul className="pulse-check-list">
              <li><span>✓</span> Memory, processor and storage activity</li>
              <li><span>✓</span> Temperature, startup, services and stability</li>
              <li><span>✓</span> Protection, updates, network and battery</li>
              <li><span>✓</span> Local support report you can review first</li>
            </ul>
            <a className="text-link" href="#/features" onClick={(event) => { event.preventDefault(); navigateToPage('features') }}>See what Pulse checks <span aria-hidden="true">↗</span></a>
          </div>
          <div className="pulse-demo" aria-label="Illustrative System Pulse result">
            <div className="demo-windowbar"><span className="demo-dots"><i /><i /><i /></span><span>Vitals / System Pulse</span><span className="demo-status"><i /> READ-ONLY</span></div>
            <div className="pulse-demo-body">
              <div className="pulse-demo-heading">
                <div><span className="section-kicker">WHOLE-SYSTEM CHECK</span><h3>System Pulse</h3></div>
                <span className="grade-pill">Example view</span>
              </div>
              <div className="pulse-score-row">
                <div className="pulse-score-ring"><span>—<small>SCORE</small></span></div>
                <div><b>Start with what matters.</b><p>Your score and findings use this PC’s own measurements.</p></div>
              </div>
              <div className="pulse-results">
                <div><span className="result-check">✓</span><b>Memory</b><small>Measured reading</small><i>Good</i></div>
                <div><span className="result-check">✓</span><b>Storage</b><small>Space &amp; activity</small><i>Checked</i></div>
                <div><span className="result-info">i</span><b>Startup</b><small>Apps at sign-in</small><i>Review</i></div>
                <div><span className="result-check">✓</span><b>Protection</b><small>Windows status</small><i>Checked</i></div>
              </div>
              <div className="why-card"><span>WHAT HELPS</span><p>Each finding offers context and one practical next step.</p><span className="why-chevron">⌄</span></div>
            </div>
          </div>
        </section>
        </>
        )}

        {activePage === 'gaming' && (
        <>
        <section className="gaming-section" id="gaming" aria-labelledby="gaming-title">
          <div className="gaming-panel">
            <div className="gaming-panel-head"><span className="gaming-mark">⌘</span><span><small>SESSION MODE</small><b>Gaming</b></span><span className="session-chip"><i /> RESTORABLE</span></div>
            <div className="gaming-metrics">
              <div><small>CPU</small><b>—</b><span>Live reading</span></div>
              <div><small>GPU · 3D</small><b>—</b><span>Live reading</span></div>
              <div><small>MEMORY</small><b>—</b><span>Live reading</span></div>
              <div><small>TEMPERATURE</small><b>—</b><span>When available</span></div>
            </div>
            <div className="preflight-list"><span className="preflight-title">PRE-FLIGHT CHECKS</span><div><i>✓</i> Windows Game Mode <b>Check</b></div><div><i>✓</i> GPU routing <b>Check</b></div><div><i>✓</i> Power &amp; memory <b>Check</b></div></div>
            <div className="gaming-panel-foot"><span>Boost for gaming</span><span>End session ↗</span></div>
          </div>
          <div className="gaming-copy">
            <span className="section-kicker">GAMING MODE</span>
            <h2 id="gaming-title">A boost with<br /><em>an end button.</em></h2>
            <p>
              Check live system readings, game detection, GPU routing and pre-flight items.
              Park selected background apps in Windows efficiency mode to keep them open—or
              choose to close apps separately.
            </p>
            <p>
              Vitals saves the original power plan and Windows settings. End the session to restore
              them; if the app or PC stops unexpectedly, the next launch checks and restores an
              unfinished session.
            </p>
            <a className="text-link" href="#/features" onClick={(event) => { event.preventDefault(); navigateToPage('features') }}>Explore Gaming details <span aria-hidden="true">↗</span></a>
          </div>
        </section>
        </>
        )}

        {activePage === 'safety' && (
        <>
        <section className="antivirus-section page-width" id="antivirus" aria-labelledby="antivirus-title">
          <div className="antivirus-icon" aria-hidden="true"><span>⬡</span></div>
          <div className="antivirus-copy">
            <span className="section-kicker">VITALS SHIELD</span>
            <h2 id="antivirus-title">Protection status,<br /><em>without the drama.</em></h2>
            <p>
              See Windows protection status in one place. Run a quick, full, or folder scan, inspect
              read-only deep checks, then review detections in a unified report. Background install
              checks and break-in watch add context; Vitals uses the system’s own protection engine.
            </p>
            <div className="antivirus-chips"><span>Quick / full / folder scans</span><span>Read-only deep checks</span><span>Windows protection engine</span></div>
            <a className="text-link" href="#/features" onClick={(event) => { event.preventDefault(); navigateToPage('features') }}>View Vitals Shield details <span aria-hidden="true">↗</span></a>
          </div>
          <div className="shield-card">
            <div className="shield-card-top"><span>PROTECTION OVERVIEW</span><span className="quiet-status"><i /> STATUS VARIES</span></div>
            <div className="shield-status"><span className="shield-check">✓</span><div><b>Protection status</b><small>Read from Windows on this PC</small></div></div>
            <div className="shield-actions"><span>Quick scan</span><span>Full scan</span><span>Folder scan</span></div>
            <div className="shield-footnote">Illustrative layout · no protection state is assumed here.</div>
          </div>
        </section>

        <section className="safety-section" id="safety" aria-labelledby="safety-title">
          <div className="safety-heading page-width">
            <span className="section-kicker">BUILT AROUND YOUR CHOICE</span>
            <h2 id="safety-title">Careful by default.<br /><em>Clear at every step.</em></h2>
            <p>Vitals shows you what it is checking, what it plans to change, and what can be put back.</p>
          </div>
          <div className="safety-grid page-width">
            {safetyItems.map((item) => (
              <article className="safety-card" key={item.title}>
                <span className="safety-number">{item.icon}</span>
                <div><h3>{item.title}</h3><p>{item.body}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="download-section page-width" id="download" aria-labelledby="download-title">
          <div className="download-surface">
            <div className="download-copy">
              <span className="section-kicker">VITALS 1.9.0 · DECEMBER 2026</span>
              <h2 id="download-title">A little more clarity<br />for your Windows PC.</h2>
              <p>Free to download. Made for Windows 10 (version 1809 or later) and Windows 11.</p>
              <div className="download-actions">
                <a className="button button-primary" href={INSTALLER_URL} download>
                  Download setup <span className="button-arrow" aria-hidden="true">↓</span>
                </a>
                <a className="button button-secondary" href={RELEASES_URL} target="_blank" rel="noreferrer">
                  Latest release on GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className="download-meta">
                <span>61 MB setup</span><i /><span>Per-user install</span><i /><span>Self-contained</span>
              </div>
              <a className="checksum-link" href={CHECKSUM_URL} download>Download the 1.9.0 SHA-256 checksum <span aria-hidden="true">↗</span></a>
            </div>
            <div className="download-art" aria-hidden="true">
              <div className="art-orbit orbit-a" /><div className="art-orbit orbit-b" />
              <div className="art-card art-card-back"><span>VITALS SHIELD</span><b>◈</b><i /></div>
              <div className="art-card art-card-front"><img src="./assets/app-icon.png" alt="" /><span>Vitals</span><small>1.9.0</small><div className="art-check">✓</div></div>
              <span className="art-spark spark-one">✦</span><span className="art-spark spark-two">✳</span>
            </div>
          </div>
          <p className="platform-note">This website adapts to phones, tablets, and computers. The Vitals desktop app is for Windows.</p>
        </section>
        </>
        )}
        </div>
      </main>

      <footer className="site-footer page-width">
        <a className="brand" href="#/overview" aria-label="Vitals home" onClick={(event) => { event.preventDefault(); navigateToPage('overview') }}>
          <img src="./assets/app-icon.png" alt="" width="32" height="32" />
          <span>Vitals</span>
        </a>
        <p>Smart PC care, with you in control.</p>
        <div className="footer-links">
          <a href={APP_REPO_URL} target="_blank" rel="noreferrer">App source <span aria-hidden="true">↗</span></a>
          <a href={RELEASES_URL} target="_blank" rel="noreferrer">Releases <span aria-hidden="true">↗</span></a>
        </div>
        <small>© 2026 Vitals</small>
      </footer>

      <dialog className="command-dialog" ref={paletteRef} onClose={() => setPaletteQuery('')} aria-labelledby="palette-title">
        <div className="dialog-topline">
          <div><span className="section-kicker">GO ANYWHERE</span><h2 id="palette-title">Find a Vitals page</h2></div>
          <button type="button" className="dialog-close" onClick={() => paletteRef.current?.close()} aria-label="Close search">×</button>
        </div>
        <label className="palette-input-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            autoFocus
            type="search"
            placeholder="Search pages and features..."
            value={paletteQuery}
            onChange={(event) => setPaletteQuery(event.target.value)}
          />
          <kbd>ESC</kbd>
        </label>
        <div className="palette-results" aria-live="polite">
          {visibleModules.length > 0 ? visibleModules.map((module) => (
            <a
              key={module.id}
              href={`#/${getPageForModule(module.id)}`}
              onClick={(event) => {
                event.preventDefault()
                navigateToPage(getPageForModule(module.id))
              }}
            >
              <span className="palette-icon">{module.icon}</span><span><b>{module.name}</b><small>{module.label}</small></span><i aria-hidden="true">↗</i>
            </a>
          )) : <p className="palette-empty">No matching page. Try “Pulse”, “Cleanup”, or “Gaming”.</p>}
        </div>
        <div className="palette-hint"><span>Use the site on any screen</span><span><kbd>Ctrl</kbd> <kbd>K</kbd> to search</span></div>
      </dialog>
    </div>
  )
}

export default App
