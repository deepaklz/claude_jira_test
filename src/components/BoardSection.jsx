import { differenceInDays, parseISO, format } from 'date-fns'
import { jiraIssueUrl } from '../lib/jira'

function pillClass(status) {
  const s = status?.toLowerCase()
  if (s === 'done') return 'pill-done'
  if (s === 'dropped') return 'pill-dropped'
  if (s === 'in progress' || s === 'in review') return 'pill-progress'
  if (s === 'blocked') return 'pill-blocked'
  if (s === 'issue') return 'pill-issue'
  return 'pill-todo'
}

function cardClass(status, issuetype) {
  if (issuetype === 'Issue' || issuetype === 'Bug') return 'c-issue'
  const s = status?.toLowerCase()
  if (s === 'done' || s === 'dropped') return 'c-done'
  if (s === 'in progress' || s === 'in review') return 'c-progress'
  if (s === 'blocked') return 'c-blocked'
  return 'c-todo'
}

function daysBadgeClass(days, status) {
  const s = status?.toLowerCase()
  if (s === 'done' || s === 'dropped') return 'db-ok'
  if (days === 0) return 'db-zero'
  if (days > 20) return 'db-danger'
  if (days > 10) return 'db-warn'
  return 'db-ok'
}

function initials(name) {
  if (!name) return '?'
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

export default function BoardSection({ board, cards, loading }) {
  const today = new Date()

  const issueCards = cards.filter(c => c.issuetype === 'Issue' || c.issuetype === 'Bug')
  const normalCards = cards.filter(c => c.issuetype !== 'Issue' && c.issuetype !== 'Bug')

  const allCards = [...normalCards, ...issueCards]

  return (
    <div className="board-section">
      <div className={`board-header ${board.cls}`}>
        <span style={{fontSize:14}}>{board.icon}</span>
        <span className="board-title">{board.label}</span>
        <span style={{fontSize:11,color:'inherit',opacity:.7,marginLeft:4}}>
          {board.key}
        </span>
        {issueCards.length > 0 && (
          <span style={{fontSize:10,background:'var(--red-bg)',color:'var(--red)',border:'1px solid #3d1010',borderRadius:3,padding:'1px 6px',marginLeft:4,fontFamily:'var(--font-mono)'}}>
            {issueCards.length} issue{issueCards.length > 1 ? 's' : ''}
          </span>
        )}
        <span className="board-count">{cards.length}</span>
      </div>
      <div className="cards-grid">
        {loading && [1,2,3].map(i => (
          <div key={i} className="card c-todo" style={{opacity:.4,height:80}} />
        ))}
        {allCards.map(card => {
          const days = Math.floor((today - new Date(card.created)) / 86400000)
          const lastActivity = differenceInDays(today, parseISO(card.updated))
          const dueDate = card.duedate ? parseISO(card.duedate) : null
          const isOverdue = dueDate && dueDate < today
          const linkedIssues = (card.issuelinks || []).filter(l => l.inward || l.outward)

          return (
            <div key={card.key} className={`card ${cardClass(card.status, card.issuetype)}`}>
              <div className="card-top">
                <a className="card-key" href={jiraIssueUrl(card.key)} target="_blank" rel="noreferrer">
                  {card.key} ↗
                </a>
                <span className={`pill ${card.issuetype === 'Issue' || card.issuetype === 'Bug' ? 'pill-issue' : pillClass(card.status)}`}>
                  {card.issuetype === 'Issue' ? 'Issue' : card.status}
                </span>
              </div>

              <div className="card-name">{card.summary}</div>

              {card.description
                ? <div className="desc-box">{card.description.slice(0, 100)}{card.description.length > 100 ? '…' : ''}</div>
                : <div className="desc-missing">⚠ Description missing — task may be stalled</div>
              }

              <div className="card-meta">
                {card.assignee && (
                  <div className="meta-row">
                    <span className="av-sm">{initials(card.assignee)}</span>
                    <span>{card.assignee}</span>
                    <span style={{color:'var(--text-3)',fontSize:10}}>(assignee)</span>
                  </div>
                )}
                {!card.assignee && (
                  <div className="meta-row" style={{color:'var(--red)'}}>⚠ Unassigned</div>
                )}
                {card.reporter && (
                  <div className="meta-row">
                    <span className="av-sm" style={{opacity:.6}}>{initials(card.reporter)}</span>
                    <span style={{color:'var(--text-3)'}}>{card.reporter}</span>
                    <span style={{color:'var(--text-3)',fontSize:10}}>(reporter)</span>
                  </div>
                )}
              </div>

              <span className={`days-badge ${daysBadgeClass(days, card.status)}`}>
                ⏱ {days === 0 ? 'Not started' : `${days} days`}
              </span>

              {linkedIssues.length > 0 && (
                <div className="linked-issue">
                  <div className="linked-issue-label">↳ linked issues</div>
                  {linkedIssues.slice(0, 2).map((l, idx) => {
                    const linkedKey = l.inward || l.outward
                    return (
                      <div key={idx} className="linked-issue-card" style={{marginBottom:4}}>
                        <a className="li-key" href={jiraIssueUrl(linkedKey)} target="_blank" rel="noreferrer">
                          {linkedKey} ↗
                        </a>
                        <div className="li-meta">{l.type}</div>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="card-footer">
                <span className="last-act">
                  {lastActivity === 0 ? 'Updated today' : `Last: ${lastActivity}d ago`}
                </span>
                {dueDate
                  ? <span className={isOverdue ? 'due-overdue' : 'due-ok'}>
                      📅 {format(dueDate, 'dd MMM')}{isOverdue ? ' — overdue' : ''}
                    </span>
                  : <span className="due-missing">No due date</span>
                }
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
