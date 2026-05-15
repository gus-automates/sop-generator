import React from 'react'

export default function SOPViewer({ sopData }) {
  if (!sopData) return null

  return (
    <div className="sop-viewer">
      <h2 className="sop-title">{sopData.title}</h2>

      <div className="sop-metadata">
        <div className="sop-metadata-item">
          <span className="sop-metadata-label">Document Number</span>
          <span className="sop-metadata-value">{sopData.document_number}</span>
        </div>
        <div className="sop-metadata-item">
          <span className="sop-metadata-label">Version</span>
          <span className="sop-metadata-value">{sopData.version}</span>
        </div>
        <div className="sop-metadata-item">
          <span className="sop-metadata-label">Effective Date</span>
          <span className="sop-metadata-value">{sopData.effective_date}</span>
        </div>
        <div className="sop-metadata-item">
          <span className="sop-metadata-label">Department</span>
          <span className="sop-metadata-value">{sopData.department}</span>
        </div>
      </div>

      <div className="sop-divider" />

      <section className="sop-section">
        <h3 className="sop-section-heading">PURPOSE</h3>
        <p className="sop-body">{sopData.purpose}</p>
      </section>

      <section className="sop-section">
        <h3 className="sop-section-heading">SCOPE</h3>
        <p className="sop-body">{sopData.scope}</p>
      </section>

      <section className="sop-section">
        <h3 className="sop-section-heading">ROLES AND RESPONSIBILITIES</h3>
        <table className="sop-table">
          <thead>
            <tr>
              <th className="sop-table-header">Role</th>
              <th className="sop-table-header">Responsibility</th>
            </tr>
          </thead>
          <tbody>
            {sopData.roles.map((r, i) => (
              <tr key={i} className={i % 2 === 0 ? 'sop-table-row--even' : 'sop-table-row--odd'}>
                <td className="sop-table-cell">{r.role}</td>
                <td className="sop-table-cell">{r.responsibility}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="sop-section">
        <h3 className="sop-section-heading">PROCEDURE</h3>
        <div className="sop-steps">
          {sopData.steps.map((step) => (
            <div key={step.step_number} className="sop-step">
              <div className="sop-step-header">
                <span className="sop-step-number">Step {step.step_number}</span>
                <span className="sop-step-title">{step.title}</span>
              </div>
              <p className="sop-step-description">{step.description}</p>
              {step.notes && (
                <p className="sop-step-note">Note: {step.notes}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {sopData.general_notes && sopData.general_notes.length > 0 && (
        <section className="sop-section">
          <h3 className="sop-section-heading">GENERAL NOTES</h3>
          <ul className="sop-bullet-list">
            {sopData.general_notes.map((note, i) => (
              <li key={i} className="sop-bullet-item">{note}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="sop-section">
        <h3 className="sop-section-heading">REVISION HISTORY</h3>
        <table className="sop-table">
          <thead>
            <tr>
              <th className="sop-table-header">Version</th>
              <th className="sop-table-header">Date</th>
              <th className="sop-table-header">Author</th>
              <th className="sop-table-header">Summary</th>
            </tr>
          </thead>
          <tbody>
            {sopData.revision_history.map((h, i) => (
              <tr key={i} className={i % 2 === 0 ? 'sop-table-row--even' : 'sop-table-row--odd'}>
                <td className="sop-table-cell">{h.version}</td>
                <td className="sop-table-cell">{h.date}</td>
                <td className="sop-table-cell">{h.author}</td>
                <td className="sop-table-cell">{h.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
