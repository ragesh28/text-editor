import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import CollabEditor from '../components/CollabEditor'
import Toolbar from '../components/Toolbar'
import PresenceBar from '../components/PresenceBar'
import useCollabEditor from '../hooks/useCollabEditor'
import '../styles/editor.css'
import '../styles/components.css'

// In production, the API is on the same domain as the static file server
const API_URL = import.meta.env.PROD 
  ? '' 
  : import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function EditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [title, setTitle] = useState('Loading…')
  const [titleEditing, setTitleEditing] = useState(false)
  const { editor, provider, ydoc } = useCollabEditor(id)

  // Fetch document title from REST API
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/api/documents/${id}`)
        if (!res.ok) {
          navigate('/')
          return
        }
        const doc = await res.json()
        setTitle(doc.title)
      } catch (err) {
        console.error('Failed to load document:', err)
      }
    }
    load()
  }, [id, navigate])

  // Save title on blur
  const saveTitle = useCallback(
    async (newTitle) => {
      const trimmed = newTitle.trim() || 'Untitled Document'
      setTitle(trimmed)
      setTitleEditing(false)
      try {
        await fetch(`${API_URL}/api/documents/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: trimmed }),
        })
      } catch (err) {
        console.error('Failed to update title:', err)
      }
    },
    [id]
  )

  return (
    <div className="editor-page">
      {/* Top bar */}
      <header className="editor-header">
        <button className="btn-back" onClick={() => navigate('/')} title="Back to documents">
          ← 
        </button>

        {titleEditing ? (
          <input
            className="title-input"
            id="doc-title-input"
            autoFocus
            defaultValue={title}
            onBlur={(e) => saveTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveTitle(e.target.value)
            }}
          />
        ) : (
          <h1
            className="editor-title"
            id="doc-title"
            onClick={() => setTitleEditing(true)}
            title="Click to rename"
          >
            {title}
          </h1>
        )}

        <PresenceBar provider={provider} />
      </header>

      {/* Toolbar */}
      <Toolbar editor={editor} />

      {/* Editor */}
      <div className="editor-container">
        <CollabEditor editor={editor} />
      </div>
    </div>
  )
}
