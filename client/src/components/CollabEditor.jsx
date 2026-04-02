import { EditorContent } from '@tiptap/react'

export default function CollabEditor({ editor }) {
  if (!editor) {
    return (
      <div className="editor-loading">
        <div className="spinner" />
        <p>Connecting to document…</p>
      </div>
    )
  }

  return <EditorContent editor={editor} />
}
