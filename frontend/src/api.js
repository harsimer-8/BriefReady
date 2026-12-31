const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function post(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

export const analyze = (projectRequest) =>
  post('/api/brief/analyze', { project_request: projectRequest })

export const refine = (previousBrief, newNotes) =>
  post('/api/brief/refine', { previous_brief: previousBrief, new_notes: newNotes })
