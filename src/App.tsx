import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Site } from './site/Site'
import { Painel } from './painel/Painel'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/painel" element={<Painel />} />
        <Route path="*" element={<Site />} />
      </Routes>
    </BrowserRouter>
  )
}
