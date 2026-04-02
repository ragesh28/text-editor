import { useEffect, useMemo, useState } from 'react'
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCursor from '@tiptap/extension-collaboration-cursor'
import Underline from '@tiptap/extension-underline'

// In production, connect to the origin's WebSocket endpoint. In dev, use the .env var.
const WS_URL = import.meta.env.PROD
  ? `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}`
  : import.meta.env.VITE_WS_URL || 'ws://localhost:4000'

// Curated color palette for user cursors
const CURSOR_COLORS = [
  '#7C3AED', '#2563EB', '#059669', '#D97706',
  '#DC2626', '#DB2777', '#7C2D12', '#0891B2',
  '#4F46E5', '#16A34A', '#EA580C', '#9333EA',
]

function getRandomColor() {
  return CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)]
}

function getUserInfo() {
  // Retrieve or prompt for a username, cache in localStorage
  let name = localStorage.getItem('collab-username')
  let color = localStorage.getItem('collab-color')

  if (!name) {
    name = prompt('Enter your name for collaboration:') || 'Anonymous'
    localStorage.setItem('collab-username', name)
  }
  if (!color) {
    color = getRandomColor()
    localStorage.setItem('collab-color', color)
  }

  return { name, color }
}

export default function useCollabEditor(docId) {
  const [provider, setProvider] = useState(null)

  // Create Y.Doc once per docId
  const ydoc = useMemo(() => new Y.Doc(), [docId])

  // Create WebSocket provider once per docId
  useEffect(() => {
    const wsProvider = new WebsocketProvider(WS_URL, docId, ydoc)
    const userInfo = getUserInfo()

    wsProvider.awareness.setLocalStateField('user', {
      name: userInfo.name,
      color: userInfo.color,
    })

    setProvider(wsProvider)

    return () => {
      wsProvider.disconnect()
      wsProvider.destroy()
    }
  }, [docId, ydoc])

  // Configure TipTap editor with collaboration extensions
  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          // Disable the built-in history — Yjs handles undo/redo
          history: false,
        }),
        Underline,
        Collaboration.configure({
          document: ydoc,
          field: 'content',
        }),
        ...(provider
          ? [
              CollaborationCursor.configure({
                provider,
                user: getUserInfo(),
              }),
            ]
          : []),
      ],
      editorProps: {
        attributes: {
          class: 'prose-editor',
          spellcheck: 'true',
        },
      },
    },
    [provider]
  )

  return { editor, provider, ydoc }
}
