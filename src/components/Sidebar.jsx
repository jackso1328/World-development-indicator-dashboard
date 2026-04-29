export default function Sidebar({ pages, activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">Global Dev Stories</div>
        <div className="sidebar-subtitle">World Development Indicators</div>
      </div>
      <div className="sidebar-divider" />
      <nav className="sidebar-nav">
        {pages.map(p => (
          <button
            key={p.id}
            className={`nav-item ${activePage === p.id ? 'active' : ''}`}
            onClick={() => onNavigate(p.id)}
          >
            <span className="nav-icon">{p.icon}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-divider" />
      <div className="sidebar-footer">
        <p>DSV Final Project — 2025-2026</p>
        <p style={{ marginTop: '0.3rem' }}>DATA-VIZ HACK-A-BIT</p>
      </div>
    </aside>
  )
}
