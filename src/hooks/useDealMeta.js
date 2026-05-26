import { useState, useEffect } from 'react'

export function useDealMeta(epicKey) {
  const storageKey = `deal_meta_${epicKey}`
  const [meta, setMeta] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? JSON.parse(saved) : { customerFull: '', dealName: '', dealAmount: '' }
    } catch { return { customerFull: '', dealName: '', dealAmount: '' } }
  })

  const save = (updates) => {
    const next = { ...meta, ...updates }
    setMeta(next)
    localStorage.setItem(storageKey, JSON.stringify(next))
  }

  return [meta, save]
}
