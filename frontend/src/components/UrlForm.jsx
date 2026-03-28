const UrlForm = ({ url, onChange, onSubmit, loading }) => (
  <form
    className="url-form"
    onSubmit={(event) => {
      event.preventDefault()
      onSubmit()
    }}
  >
    <label className="url-form__label" htmlFor="audit-url">
      Page URL
    </label>
    <div className="url-form__controls">
      <input
        id="audit-url"
        type="url"
        placeholder="https://www.example.com"
        value={url}
        onChange={(event) => onChange(event.target.value)}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Auditing' : 'Run Audit'}
      </button>
    </div>
  </form>
)

export default UrlForm
