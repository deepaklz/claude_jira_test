import { jiraIssueUrl } from '../lib/jira'

function pillClass(status) {
  const s = status?.toLowerCase()
  if (s === 'done') return 'pill-done'
  if (s === 'in progress') return 'pill-progress'
  if (s === 'blocked') return 'pill-blocked'
  return 'pill-todo'
}

function FulfillmentCard({ card, type }) {
  if (!card) {
    return (
      <div className="ff-card c-missing">
        <div className="card-top">
          <span style={{fontSize:10,color:'var(--red)',fontWeight:600,display:'flex',alignItems:'center',gap:4}}>
            ⚠ Card missing
          </span>
          <span className="pill pill-blocked">Missing</span>
        </div>
        <div className="card-name" style={{color:'var(--red)'}}>
          {type === 'hw' ? 'Hardware — dispatch to customer' : 'Customer email — development complete'}
          <span style={{fontWeight:400,fontSize:11,marginLeft:4}}>(expected card)</span>
        </div>
        <div className="missing-alert">
          ⚠ No {type === 'hw' ? 'hardware dispatch' : 'customer completion email'} card found in this EPIC. Fulfillment action missing.
        </div>
        <div style={{marginTop:8,fontSize:11,color:'var(--text-3)'}}>
          Expected pattern:{' '}
          <code style={{fontFamily:'var(--font-mono)',fontSize:10,background:'var(--bg-4)',padding:'1px 5px',borderRadius:3}}>
            {type === 'hw' ? 'Hardware — [item] dispatch' : 'Customer email — [module] complete'}
          </code>
        </div>
        <div className="card-footer" style={{marginTop:10}}>
          <span style={{fontSize:10,color:'var(--red)'}}>Action required: create card</span>
          <span className="due-missing">No due date</span>
        </div>
      </div>
    )
  }

  const isHw = type === 'hw'

  return (
    <div className={`ff-card ${card.status?.toLowerCase() === 'done' ? 'c-done' : card.status?.toLowerCase() === 'blocked' ? 'c-blocked' : 'c-progress'}`}>
      <div className="card-top">
        <a className="card-key" href={jiraIssueUrl(card.key)} target="_blank" rel="noreferrer">
          {card.key} ↗
        </a>
        <span className={`pill ${pillClass(card.status)}`}>{card.status}</span>
      </div>
      <div className="card-name">{card.summary}</div>

      {card.description
        ? <div className="desc-box">{card.description.slice(0, 100)}{card.description.length > 100 ? '…' : ''}</div>
        : <div className="desc-missing">⚠ Description missing</div>
      }

      {isHw && (
        <div style={{marginTop:6,marginBottom:6}}>
          {[
            { label: 'Build approved', done: true },
            { label: 'Quality check', done: card.status?.toLowerCase() !== 'backlog' },
            { label: 'Dispatch to customer', done: card.status?.toLowerCase() === 'done' },
            { label: 'Delivery confirmation', done: false },
          ].map((step, i) => (
            <div key={i} className="hw-step">
              <span className={`hw-dot ${step.done ? 'dot-done' : i === 1 && card.status?.toLowerCase() === 'in progress' ? 'dot-active' : 'dot-todo'}`} />
              <span className={`hw-step-label ${!step.done && i === 1 ? 'active' : ''}`}>{step.label}</span>
            </div>
          ))}
        </div>
      )}

      {!isHw && card.assignee && (
        <div className="meta-row" style={{fontSize:11,color:'var(--text-3)',marginBottom:6}}>
          ✉ To: {card.assignee}
        </div>
      )}
      {!isHw && !card.assignee && (
        <div className="desc-missing" style={{marginTop:6}}>⚠ No owner — email not assigned</div>
      )}

      <div className="card-footer">
        <span className="last-act">{card.assignee || 'Unassigned'}</span>
        {card.duedate
          ? <span className="due-ok">📅 {card.duedate}</span>
          : <span className="due-missing">No due date</span>
        }
      </div>
    </div>
  )
}

export default function FulfillmentSection({ hwCards, emailCards }) {
  return (
    <div className="ff-section">
      <div className="ff-header">
        <span style={{fontSize:14}}>◈</span>
        <span className="ff-header-title">Hardware dispatch &amp; customer communication</span>
        <span style={{marginLeft:'auto',fontSize:11,color:'var(--text-3)'}}>
          these must exist as cards inside this EPIC
        </span>
      </div>
      <div className="ff-grid">
        <div>
          <div style={{fontSize:11,fontWeight:600,color:'var(--text-3)',padding:'8px 12px 4px',textTransform:'uppercase',letterSpacing:'.07em'}}>
            Hardware dispatch
          </div>
          {hwCards.length === 0
            ? <div style={{padding:'0 8px 8px'}}><FulfillmentCard card={null} type="hw" /></div>
            : hwCards.map(c => <div key={c.key} style={{padding:'0 8px 8px'}}><FulfillmentCard card={c} type="hw" /></div>)
          }
        </div>
        <div>
          <div style={{fontSize:11,fontWeight:600,color:'var(--text-3)',padding:'8px 12px 4px',textTransform:'uppercase',letterSpacing:'.07em'}}>
            Customer communication
          </div>
          {emailCards.length === 0
            ? <div style={{padding:'0 8px 8px'}}><FulfillmentCard card={null} type="email" /></div>
            : emailCards.map(c => <div key={c.key} style={{padding:'0 8px 8px'}}><FulfillmentCard card={c} type="email" /></div>)
          }
        </div>
      </div>
    </div>
  )
}
