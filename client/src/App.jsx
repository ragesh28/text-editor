import { Routes, Route } from 'react-router-dom'
import DocumentList from './pages/DocumentList'
import EditorPage from './pages/EditorPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DocumentList />} />
      <Route path="/doc/:id" element={<EditorPage />} />
    </Routes>
  )
}
