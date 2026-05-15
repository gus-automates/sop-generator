import React, { useState } from 'react'

export default function DownloadButton({ sopData }) {
  const [downloading, setDownloading] = useState(false)

  async function handleDownload() {
    if (downloading) return

    setDownloading(true)

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sop: sopData }),
      })

      if (!response.ok) {
        alert('The download failed. Please try again.')
        return
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      // Build a slugified filename from the SOP title
      const slug = (sopData.title || 'SOP')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')

      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `SOP-${slug}.docx`
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)

      URL.revokeObjectURL(url)
    } catch {
      alert('The download failed. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <button
      className="btn btn--download"
      onClick={handleDownload}
      disabled={downloading}
    >
      {downloading ? 'Downloading...' : 'Download as .docx'}
    </button>
  )
}
