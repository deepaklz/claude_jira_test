import { useState, useEffect } from 'react'
import { fetchEpicChildren, jiraIssueUrl, activeDays, statusColor } from '../lib/jira'
import { useDealMeta } from '../hooks/useDealMeta'
import { differenceInDays, parseISO, format } from 'date-fns'
import BoardSection from './BoardSection'
import FulfillmentSection from './FulfillmentSection'
import DealMetaTable from './DealMetaTable'

const BOARDS = [
  { key: 'NWP',   label: 'Product board',  cls: 'bh-product',  icon: '⬡' },
  { key: 'PROD',  label: 'Product board',  cls: 'bh-product',  icon: '⬡' },
  { key: 'DE',    label: 'Design board',   cls: 'bh-design',   icon: '◈' },
  { key: 'ENG',   label: 'Tech board',     cls: 'bh-tech',     icon: '◎' },
  { key: 'QA',    label: 'QA board',       cls: 'bh-qa',       icon: '◉' },
  { key: 'DEVOPS',label: 'DevOps board',   cls: 'bh-devops',   icon: '▲' },
]

function pillClass(status) {
  const s = status?.toLowerCase()
  if (s === 'done') return 'pill-done'
  if (s === 'dropped') return 'pill-dropped'
  if (s === 'in progress' || s === 'in review') return 'pill-progress'
  if (s === 'blocked') return 'pill-blocked'
  return 'pill-todo'
}

function statusText(s) {
  const l = s?.toLowerCase()
  if (l === 'done') return 'Done'
  if (l === 'dropped') return 'Dropped'
  if (l === 'in progress') return 'In progress'
  if (l === 'blocked') return 'Blocked'
  if (l === 'backlog') return 'Backlog'
  return s || 'To do'
}

export default function EpicDashboard({ epic }) {
  const [children, setChildren] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setChildren([])
    fetchEpicChildren(epic.key)
      .then(setChildren)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [epic.key])

  const days = activeDays(epic.created, epic.status, epic.updated)
  const today = new Date()
  const dueDate = epic.duedate ? parseISO(epic.duedate) : null
  const delayDays = dueDate ? differenceInDays(today, dueDate) : null

  // Group children by board project
  const byBoard = {}
  children.forEach(c => {
    const proj = c.project || 'NWP'
    if (!byBoard[proj]) byBoard[proj] = []
    byBoard[proj].push(c)
  })

  // Stalled cards for accountability
  const stalledCards = children.filter(c => {
    const lastActivity = differenceInDays(today, parseISO(c.updated))
    const statusLow = c.status?.toLowerCase()
    return (lastActivity >= 5 && statusLow !== 'done' && statusLow !== 'dropped') ||
           statusLow === 'blocked'
  }).sort((a, b) => differenceInDays(today, parseISO(b.updated)) - differenceInDays(today, parseISO(a.updated)))

  // Identify fulfillment cards
  const hwCards = children.filter(c =>
    /hardware|dispatch|instrument|sensor|device|shipment/i.test(c.summary)
  )
  const emailCards = children.filter(c =>
    /customer email|email.*complete|development complete|go.?live|notification/i.test(c.summary)
  )

  // All non-fulfillment children
  const mainChildren = children.filter(c =>
    !hwCards.includes(c) && !emailCards.includes(c)
  )
  const mainByBoard = {}
  mainChildren.forEach(c => {
    if (!mainByBoard[c.project]) mainByBoard[c.project] = []
    mainByBoard[c.project].push(c)
  })

  return (
    <div className="dashboard">
      {/* SCORECARD */}
      <div className="scorecard">
        <div className="scorecard-header">
          <span style={{fontFamily:'var(--font-mono)',fontSize:12,color:'var(--text-3)'}}>EPIC</span>
          <span className="scorecard-title">{epic.summary}</span>
          <a className="jira-link" href={jiraIssueUrl(epic.key)} target="_blank" rel="noreferrer">
            {epic.key} ↗
          </a>
        </div>
        <table className="sc-table">
          <tbody>
            <tr>
              <td className="sc-label">EPIC name</td>
              <td><span className="sc-val">{epic.summary}</span></td>
            </tr>
            <tr>
              <td className="sc-label">Status</td>
              <td><span className={`pill ${pillClass(epic.status)}`}>{statusText(epic.status)}</span></td>
            </tr>
            <tr>
              <td className="sc-label">Reporter</td>
              <td><span className="sc-val muted">{epic.reporter || '—'}</span></td>
            </tr>
            <tr>
              <td className="sc-label">Assignee</td>
              <td><span className="sc-val muted">{epic.assignee || <span style={{color:'var(--red)'}}>Unassigned</span>}</span></td>
            </tr>
            <tr>
              <td className="sc-label">
                Due date
              </td>
              <td>
                {dueDate
                  ? <span className={`sc-val ${delayDays > 0 ? 'danger' : 'ok'}`}>
                      {format(dueDate, 'dd MMM yyyy')}
                      {delayDays > 0 && ` — overdue by ${delayDays}d`}
                    </span>
                  : <span className="due-missing">No due date set</span>
                }
              </td>
            </tr>
            <tr>
              <td className="sc-label">
                Active days
                <div className="sc-sublabel">created → done date or today</div>
              </td>
              <td>
                <span className={`sc-val ${days > 30 ? 'warn' : days > 60 ? 'danger' : ''}`}>
                  {days} days
                  <span style={{fontWeight:400,color:'var(--text-3)',fontSize:11,marginLeft:6}}>
                    ({format(parseISO(epic.created), 'dd MMM yyyy')} → today)
                  </span>
                </span>
              </td>
            </tr>
            <tr>
              <td className="sc-label">No. of sprints linked</td>
              <td>
                {epic.labels?.length > 0
                  ? <div className="sprint-chips">{epic.labels.map(l => <span key={l} className="sprint-chip">{l}</span>)}</div>
                  : <span className="sc-val muted">—</span>
                }
              </td>
            </tr>
            <tr>
              <td className="sc-label">Project delay days</td>
              <td>
                <span className={`sc-val ${delayDays > 0 ? 'danger' : delayDays === null ? 'muted' : 'ok'}`}>
                  {delayDays === null ? '—' : delayDays > 0 ? `+${delayDays} days` : 'On track'}
                </span>
              </td>
            </tr>
            <tr>
              <td className="sc-label">Description</td>
              <td>
                {epic.description
                  ? <span className="sc-val muted" style={{fontStyle:'italic',fontSize:12}}>{epic.description.slice(0,120)}{epic.description.length > 120 ? '…' : ''}</span>
                  : <span style={{fontSize:12,color:'var(--red)'}}>⚠ No description</span>
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ACCOUNTABILITY */}
      {stalledCards.length > 0 && <>
        <div className="section-label">accountability — stalled &amp; overdue</div>
        <div className="acct-wrap" style={{marginBottom:20}}>
          <table className="acct-table">
            <thead>
              <tr>
                <th style={{width:120}}>Card</th>
                <th style={{width:70}}>Board</th>
                <th style={{width:150}}>Assignee</th>
                <th style={{width:150}}>Reporter</th>
                <th style={{width:110}}>Days stalled</th>
                <th style={{width:100}}>Last activity</th>
              </tr>
            </thead>
            <tbody>
              {stalledCards.map(card => {
                const daysStalled = differenceInDays(today, parseISO(card.updated))
                return (
                  <tr key={card.key}>
                    <td>
                      <a className="card-key" href={jiraIssueUrl(card.key)} target="_blank" rel="noreferrer">{card.key} ↗</a>
                      <div style={{fontSize:10,color:'var(--text-3)',marginTop:1}}>{card.summary.slice(0,35)}{card.summary.length>35?'…':''}</div>
                    </td>
                    <td><span className={`pill ${pillClass(card.status)}`}>{card.project}</span></td>
                    <td>
                      <div className="person-cell">
                        <span className="av">{card.assignee ? card.assignee.split(' ').map(w=>w[0]).join('').slice(0,2) : '?'}</span>
                        <div><div className="pname">{card.assignee || 'Unassigned'}</div></div>
                      </div>
                    </td>
                    <td>
                      <div className="person-cell">
                        <span className="av">{card.reporter ? card.reporter.split(' ').map(w=>w[0]).join('').slice(0,2) : '?'}</span>
                        <div><div className="pname">{card.reporter || '—'}</div></div>
                      </div>
                    </td>
                    <td>
                      <span style={{color: daysStalled>10?'var(--red)':'var(--amber)',fontWeight:500,fontFamily:'var(--font-mono)',fontSize:12}}>
                        {daysStalled}d
                      </span>
                      <div className="bar-wrap"><div className="bar-fill" style={{width:`${Math.min(100,daysStalled*4)}%`,background:daysStalled>10?'var(--red)':'var(--amber)'}} /></div>
                    </td>
                    <td style={{fontFamily:'var(--font-mono)',fontSize:11,color:daysStalled>7?'var(--red)':'var(--text-3)'}}>
                      {daysStalled}d ago
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </>}

      {/* SPRINT LINKAGE */}
      {epic.labels?.length > 0 && <>
        <div className="section-label">sprint linkage</div>
        <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:20,padding:'10px 12px',background:'var(--bg-2)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)'}}>
          {epic.labels.map(l => <span key={l} className="sprint-chip">{l}</span>)}
        </div>
      </>}

      <div className="divider" />

      {/* BOARDS */}
      <div className="section-label">board cards</div>
      {loading && <div className="dashboard-loading">⟳ Loading linked cards…</div>}

      {BOARDS.map(board => {
        const cards = mainByBoard[board.key] || []
        if (!loading && cards.length === 0) return null
        return (
          <BoardSection key={board.key} board={board} cards={cards} loading={loading} />
        )
      })}

      <div className="divider" />

      {/* FULFILLMENT */}
      <div className="section-label">fulfillment validation — hardware &amp; customer comms</div>
      <FulfillmentSection hwCards={hwCards} emailCards={emailCards} />

      <div className="divider" />

      {/* DEAL META */}
      <div className="section-label">deal &amp; customer metadata — manually maintained</div>
      <DealMetaTable epicKey={epic.key} epicSummary={epic.summary} />
    </div>
  )
}
