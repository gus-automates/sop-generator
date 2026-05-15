import React from 'react'

export default function InputForm({
  description,
  setDescription,
  title,
  setTitle,
  department,
  setDepartment,
  onSubmit,
  loading,
}) {
  function handleSubmit(e) {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form className="input-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label" htmlFor="description">
          Process Description <span className="required-marker">*</span>
        </label>
        <textarea
          id="description"
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the process you want to document. Be as detailed or as brief as you like. The more context you provide, the more accurate the SOP will be."
          disabled={loading}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group form-group--half">
          <label className="form-label" htmlFor="title">
            Title <span className="optional-marker">(optional)</span>
          </label>
          <input
            id="title"
            type="text"
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Leave blank to auto-generate"
            disabled={loading}
          />
        </div>

        <div className="form-group form-group--half">
          <label className="form-label" htmlFor="department">
            Department <span className="optional-marker">(optional)</span>
          </label>
          <input
            id="department"
            type="text"
            className="form-input"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. Operations, HR, Finance"
            disabled={loading}
          />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={loading}
        >
          {loading ? 'Generating...' : 'Generate SOP'}
        </button>
      </div>
    </form>
  )
}
