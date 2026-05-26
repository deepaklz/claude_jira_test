import { useState } from 'react'
import { useDealMeta } from '../hooks/useDealMeta'
import { jiraIssueUrl } from '../lib/jira'

export default function DealMetaTable({ epicKey, epicSummary }) {
  const [meta, save] = useDealMeta(epicKey)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState(meta)

  const handleSave = () => {
    save(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="deal-wrap">
      <table className="deal-table">
        <thead>
          <tr>
            <th style={{width:80}}>Epic ID</th>
            <th>Full customer name</th>
            <th>Deal name</th>
            <th style={{width:110}}>Deal amount</th>
            <th style={{width:80}}>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <a className="card-key" href={jiraIssueUrl(epicKey)} target="_blank" rel="noreferrer">
                {epicKey} ↗
              </a>
            </td>
            <td>
              <input
                className="deal-input"
                value={form.customerFull}
                placeholder="Enter full customer name…"
                onChange={e => setForm(f => ({...f, customerFull: e.target.value}))}
              />
            </td>
            <td>
              <input
                className="deal-input"
                value={form.dealName}
                placeholder={epicSummary}
                onChange={e => setForm(f => ({...f, dealName: e.target.value}))}
              />
            </td>
            <td>
              <input
                className="deal-input"
                value={form.dealAmount}
                placeholder="₹0"
                onChange={e => setForm(f => ({...f, dealAmount: e.target.value}))}
                style={{width:90}}
              />
            </td>
            <td>
              <button className="save-btn" onClick={handleSave}>Save</button>
              <span className={`saved-tag ${saved ? 'show' : ''}`}>✓ saved</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
