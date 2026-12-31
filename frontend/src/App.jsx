import { useState } from 'react'
import { analyze } from './api.js'

const STATUSES = ['confirmed', 'unclear', 'missing']

export default function App() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!text.trim()) return setError('Enter a project request first.')
    setError('')
    setLoading(true)
    try {
      setResult(await analyze(text))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">BriefReady</h1>
      <p className="text-sm text-gray-600">AI output needs human review.</p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          className="w-full rounded border p-3"
          rows={5}
          maxLength={8000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste the client's project request"
        />
        <button className="rounded bg-black px-4 py-2 text-white" disabled={loading}>
          {loading ? 'Analysing…' : 'Analyse'}
        </button>
        {error && <p role="alert" className="text-red-700">{error}</p>}
      </form>

      {result && (
        <>
          {STATUSES.map((status) => (
            <section key={status}>
              <h2 className="text-xl font-semibold capitalize">{status}</h2>
              <ul className="list-disc pl-5">
                {result.requirements
                  .filter((r) => r.status === status)
                  .map((r) => (
                    <li key={r.id}>
                      {r.name}
                      {r.evidence && <q className="ml-2 text-gray-500">{r.evidence}</q>}
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          <section>
            <h2 className="text-xl font-semibold">Questions</h2>
            <ol className="list-decimal pl-5">
              {result.questions.map((q) => (
                <li key={q.id}>{q.text} (priority {q.priority_score})</li>
              ))}
            </ol>
          </section>
        </>
      )}
    </main>
  )
}
