import MarkdownPreview from './MarkdownPreview';

export default function MarkdownEditor({ value, onChange }) {
  return (
    <div className="editor-grid">
      <div className="form-group">
        <label className="form-label">Markdown Content</label>
        <textarea
          className="form-textarea"
          rows={18}
          placeholder="Write your article in Markdown... Use ```javascript for syntax-highlighted code blocks!"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Live Preview</label>
        <div
          className="card"
          style={{ minHeight: '420px', maxHeight: '520px', overflowY: 'auto' }}
        >
          <MarkdownPreview content={value} />
        </div>
      </div>
    </div>
  );
}
