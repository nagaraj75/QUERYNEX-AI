const PAGES = [
  ['intro', '#top', 'Introduction'],
  ['problem', '#/problem', 'Problem'],
  ['agents', '#/agents', 'Agents'],
  ['safety', '#/safety', 'Safety'],
  ['engines', '#/engines', 'Engines'],
  ['roadmap', '#/roadmap', 'Roadmap'],
  ['metrics', '#/metrics', 'Metrics'],
  ['demo', '#/demo', '▶ Live Demo'],
];

/* Shared two-tier header: primary page nav (spread, edge-to-edge) + amber CTA,
   slim sub-bar for the current page's section anchors. */
export default function Header({ page = 'intro', sub = [] }) {
  return (
    <header className="site-head">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="nav-row">
        <a href="#top" aria-label="QUERYNEX AI home">
          <img src="/logo.png" alt="QUERYNEX AI — Autonomous Database Intelligence" className="nav-logo" />
        </a>
        <nav aria-label="Primary">
          {PAGES.map(([key, href, label]) => (
            <a key={key} href={href} className={page === key ? 'active' : ''} aria-current={page === key ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <a href="#/contact" className="cta">Request Pilot</a>
      </div>
      {sub.length > 0 && (
        <div className="subnav"><nav aria-label="Sections on this page">
          {sub.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav></div>
      )}
    </header>
  );
}
