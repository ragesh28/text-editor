export default function Toolbar({ editor }) {
  if (!editor) return null

  const buttons = [
    {
      id: 'btn-bold',
      label: 'B',
      title: 'Bold (Ctrl+B)',
      command: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive('bold'),
      className: 'toolbar-btn bold',
    },
    {
      id: 'btn-italic',
      label: 'I',
      title: 'Italic (Ctrl+I)',
      command: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive('italic'),
      className: 'toolbar-btn italic',
    },
    {
      id: 'btn-underline',
      label: 'U',
      title: 'Underline (Ctrl+U)',
      command: () => editor.chain().focus().toggleUnderline().run(),
      isActive: editor.isActive('underline'),
      className: 'toolbar-btn underline',
    },
  ]

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting options">
      {buttons.map((btn) => (
        <button
          key={btn.id}
          id={btn.id}
          className={`${btn.className}${btn.isActive ? ' is-active' : ''}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={btn.command}
          title={btn.title}
          type="button"
        >
          {btn.label}
        </button>
      ))}

      <div className="toolbar-divider" />

      {/* Heading shortcuts */}
      <button
        id="btn-h1"
        className={`toolbar-btn${editor.isActive('heading', { level: 1 }) ? ' is-active' : ''}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        title="Heading 1"
        type="button"
      >
        H1
      </button>
      <button
        id="btn-h2"
        className={`toolbar-btn${editor.isActive('heading', { level: 2 }) ? ' is-active' : ''}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        title="Heading 2"
        type="button"
      >
        H2
      </button>

      <div className="toolbar-divider" />

      {/* Lists */}
      <button
        id="btn-bullet-list"
        className={`toolbar-btn${editor.isActive('bulletList') ? ' is-active' : ''}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        title="Bullet List"
        type="button"
      >
        •
      </button>
      <button
        id="btn-ordered-list"
        className={`toolbar-btn${editor.isActive('orderedList') ? ' is-active' : ''}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        title="Numbered List"
        type="button"
      >
        1.
      </button>
    </div>
  )
}
