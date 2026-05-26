import { useState, useEffect } from 'react'
import { fetchEpics } from './lib/jira'
import EpicDashboard from './components/EpicDashboard'
import './App.css'

const ENV = import.meta.env.VITE_ENV || 'development'

export default function App() {
  const [epics, setEpics] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    fetchEpics()
      .then(data => { setEpics(data); if (data.length) setSelected(data[0]) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = epics.filter(e =>
    e.summary.toLowerCase().includes(search.toLowerCase()) ||
    e.key.toLowerCase().includes(search.toLowerCase())
  )

  const statusBadgeClass = (status) => {
    const s = status?.toLowerCase()
    if (s === 'done') return 'badge-done'
    if (s === 'dropped') return 'badge-dropped'
    if (s === 'in progress') return 'badge-progress'
    return 'badge-todo'
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <span className="brand-icon">⬡</span>
            {sidebarOpen && <span className="brand-name">Epic Tracker</span>}
          </div>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle sidebar">
            {sidebarOpen ? '←' : '→'}
          </button>
        </div>

        {sidebarOpen && (
          <div className="sidebar-search-wrap">
            <input
              className="sidebar-search"
              placeholder="Search EPICs…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        )}

        <nav className="epic-list">
          {loading && <div className="sidebar-loading">Loading EPICs…</div>}
          {error && <div className="sidebar-error">⚠ {error}</div>}
          {filtered.map(epic => (
            <button
              key={epic.key}
              className={`epic-item ${selected?.key === epic.key ? 'active' : ''}`}
              onClick={() => setSelected(epic)}
              title={epic.summary}
            >
              <span className={`epic-dot ${statusBadgeClass(epic.status)}`} />
              {sidebarOpen && (
                <span className="epic-item-content">
                  <span className="epic-item-key">{epic.key}</span>
                  <span className="epic-item-name">{epic.summary}</span>
                </span>
              )}
            </button>
          ))}
        </nav>

        {sidebarOpen && (
          <div className="sidebar-footer">
            <span className={`env-pill env-${ENV}`}>{ENV}</span>
            <span className="footer-org">nowpurchase.atlassian.net</span>
          </div>
        )}
      </aside>

      <main className="main-content">
        {selected
          ? <EpicDashboard epic={selected} />
          : !loading && <div className="empty-state">Select an EPIC from the sidebar</div>
        }
      </main>
    </div>
  )
}
