import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/components.css'

// In production, the API is on the same domain as the static file server
const API_URL = import.meta.env.PROD 
  ? '' 
  : import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function DocumentList() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function fetchDocuments() {
    try {
      const res = await fetch(`${API_URL}/api/documents`)
      const data = await res.json()
      setDocuments(data)
    } catch (err) {
      console.error('Failed to fetch documents:', err)
    } finally {
      setLoading(false)
    }
  }

  async function createDocument() {
    try {
      const res = await fetch(`${API_URL}/api/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled Document' }),
      })
      const doc = await res.json()
      navigate(`/doc/${doc.id}`)
    } catch (err) {
      console.error('Failed to create document:', err)
    }
  }

  async function deleteDocument(e, id) {
    e.stopPropagation()
    if (!confirm('Delete this document?')) return
    try {
      await fetch(`${API_URL}/api/documents/${id}`, { method: 'DELETE' })
      setDocuments((prev) => prev.filter((d) => d.id !== id))
    } catch (err) {
      console.error('Failed to delete document:', err)
    }
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="doc-list-page">
      <header className="doc-list-header">
        <div className="doc-list-header-inner">
          <h1 className="logo">
            <img src="/logo.png" alt="CollabEdit Logo" className="logo-img" /> CollabEdit
          </h1>
          <p className="subtitle">Real-time collaborative editing</p>
        </div>
      </header>

      <main className="doc-list-main">
        <div className="doc-list-toolbar">
          <h2>Your Documents</h2>
          <button id="btn-new-doc" className="btn-primary" onClick={createDocument}>
            <span className="btn-icon">+</span> New Document
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading documents…</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h3>No documents yet</h3>
            <p>Create your first document to start collaborating.</p>
            <button className="btn-primary" onClick={createDocument}>
              <span className="btn-icon">+</span> Create Document
            </button>
          </div>
        ) : (
          <div className="doc-grid">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="doc-card"
                id={`doc-card-${doc.id}`}
                onClick={() => navigate(`/doc/${doc.id}`)}
              >
                <div className="doc-card-preview">
                  <div className="doc-card-lines">
                    <div className="line line-1" />
                    <div className="line line-2" />
                    <div className="line line-3" />
                    <div className="line line-4" />
                  </div>
                </div>
                <div className="doc-card-info">
                  <h3 className="doc-card-title">{doc.title}</h3>
                  <span className="doc-card-date">{formatDate(doc.updated_at)}</span>
                </div>
                <button
                  className="doc-card-delete"
                  id={`btn-delete-${doc.id}`}
                  onClick={(e) => deleteDocument(e, doc.id)}
                  title="Delete document"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
