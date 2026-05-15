import React, { useState } from 'react'
import InputForm from './components/InputForm.jsx'
import SOPViewer from './components/SOPViewer.jsx'
import DownloadButton from './components/DownloadButton.jsx'

export default function App() {
  const [description, setDescription] = useState('')
  const [title, setTitle] = useState('')
  const [department, setDepartment] = useState('')
  const [loading, setLoading] = useState(false)
  const [sopData, setSopData] = useState(null)
  const [error, setError] = useState(null)

  async function handleGenerate() {
    if (!description || description.trim() === '') {
      setError('Please describe the process before generating.')
      return
    }

    setError(null)
    setSopData(null)
    setLoading(true)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, title, department }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Something went wrong generating the SOP. Please try again.')
        return
      }

      setSopData(data.sop)
    } catch {
      setError('Something went wrong generating the SOP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>SOP Generator</h1>
        <p className="app-tagline">Turn a process description into a formatted Standard Operating Procedure in seconds.</p>
      </header>

      <main className="app-main">
        <InputForm
          description={description}
          setDescription={setDescription}
          title={title}
          setTitle={setTitle}
          department={department}
          setDepartment={setDepartment}
          onSubmit={handleGenerate}
          loading={loading}
        />

        {loading && (
          <div className="loading-message">
            Generating your SOP...
          </div>
        )}

        {error && (
          <div className="error-box" role="alert">
            {error}
          </div>
        )}

        {sopData && !loading && (
          <div className="results-section">
            <div className="results-actions">
              <DownloadButton sopData={sopData} />
            </div>
            <SOPViewer sopData={sopData} />
            <div className="results-actions results-actions--bottom">
              <DownloadButton sopData={sopData} />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
