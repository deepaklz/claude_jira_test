const CLOUD_ID = import.meta.env.VITE_JIRA_CLOUD_ID || 'ddbcb327-7403-4592-89c6-f8b871c38bb9'
const API_TOKEN = import.meta.env.VITE_JIRA_API_TOKEN || ''
const EMAIL = import.meta.env.VITE_JIRA_EMAIL || ''
const JIRA_URL = import.meta.env.VITE_JIRA_BASE_URL || 'https://nowpurchase.atlassian.net'

// Dev: go through Vite proxy at /api/jira (proxy adds auth server-side, no CORS)
// Prod: direct call with Authorization header
const IS_DEV = import.meta.env.DEV
const BASE = IS_DEV
  ? `/api/jira/ex/jira/${CLOUD_ID}/rest/api/3`
  : `https://api.atlassian.com/ex/jira/${CLOUD_ID}/rest/api/3`

function makeHeaders() {
  if (IS_DEV) return { 'Accept': 'application/json' }
  const encoded = btoa(unescape(encodeURIComponent(`${EMAIL}:${API_TOKEN}`)))
  return { 'Authorization': `Basic ${encoded}`, 'Accept': 'application/json' }
}

export function jiraIssueUrl(key) {
  return `${JIRA_URL}/browse/${key}`
}

export function activeDays(createdStr, status, updatedStr) {
  const created = new Date(createdStr)
  const end = (status === 'Done' || status === 'Dropped') ? new Date(updatedStr) : new Date()
  return Math.max(0, Math.floor((end - created) / 86400000))
}

export function statusColor(status) {
  const s = status?.toLowerCase() || ''
  if (s === 'done') return 'done'
  if (s === 'dropped') return 'dropped'
  if (s === 'in progress' || s === 'in review') return 'progress'
  if (s === 'blocked') return 'blocked'
  return 'todo'
}

async function jiraFetch(path, params = {}) {
  const url = new URL(`${BASE}${path}`, window.location.origin)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  const res = await fetch(url.toString(), { headers: makeHeaders() })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Jira ${res.status}: ${text.slice(0, 200)}`)
  }
  return res.json()
}

export async function fetchEpics() {
  const fields = [
    'summary', 'status', 'assignee', 'reporter', 'description',
    'duedate', 'created', 'updated', 'priority', 'labels', 'customfield_10014'
  ].join(',')
  const data = await jiraFetch('/search', {
    jql: 'project = NWP AND issuetype = Epic ORDER BY created DESC',
    maxResults: 50,
    fields
  })
  return data.issues.map(normalizeIssue)
}

export async function fetchEpicChildren(epicKey) {
  const fields = [
    'summary', 'status', 'assignee', 'reporter', 'description',
    'duedate', 'created', 'updated', 'issuetype', 'project', 'issuelinks'
  ].join(',')

  const queries = [
    `"Epic Link" = ${epicKey}`,
    `issue in childIssuesOf("${epicKey}")`,
    `project in (PROD, DE, ENG, QA, DEVOPS) AND "Epic Link" = ${epicKey}`,
  ]

  const results = await Promise.allSettled(
    queries.map(jql => jiraFetch('/search', { jql, maxResults: 50, fields }))
  )

  const seen = new Set()
  const all = []
  results.forEach(r => {
    if (r.status === 'fulfilled') {
      r.value.issues?.forEach(i => {
        if (!seen.has(i.key)) { seen.add(i.key); all.push(normalizeIssue(i)) }
      })
    }
  })
  return all
}

function normalizeIssue(i) {
  const f = i.fields
  return {
    key: i.key,
    id: i.id,
    summary: f.summary,
    status: f.status?.name || 'Unknown',
    statusCategory: f.status?.statusCategory?.key || 'new',
    assignee: f.assignee?.displayName || null,
    reporter: f.reporter?.displayName || null,
    description: extractText(f.description),
    duedate: f.duedate || null,
    created: f.created,
    updated: f.updated,
    issuetype: f.issuetype?.name || 'Task',
    project: f.project?.key || 'NWP',
    projectName: f.project?.name || 'Project',
    priority: f.priority?.name || 'Medium',
    labels: f.labels || [],
    issuelinks: (f.issuelinks || []).map(l => ({
      type: l.type?.name,
      inward: l.inwardIssue?.key,
      outward: l.outwardIssue?.key,
    }))
  }
}

function extractText(doc) {
  if (!doc) return null
  if (typeof doc === 'string') return doc
  const texts = []
  function walk(node) {
    if (!node) return
    if (node.type === 'text') texts.push(node.text || '')
    if (node.content) node.content.forEach(walk)
  }
  walk(doc)
  return texts.join(' ').trim() || null
}
