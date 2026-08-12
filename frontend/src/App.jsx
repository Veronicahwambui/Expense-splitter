import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import GroupDetail from './pages/GroupDetail'
import Dashboard from './pages/Dashboard'
import './App.css'

function Nav() {
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'
  const isDash = location.pathname === '/dashboard'

  return (
    <nav className="top-nav">
      <span className="nav-brand" onClick={() => navigate('/')}>⚡ Splitter</span>
      <div className="nav-links">
        <button
          className={`nav-link ${isHome ? 'active' : ''}`}
          onClick={() => navigate('/')}
        >
          Home
        </button>
        <button
          className={`nav-link ${isDash ? 'active' : ''}`}
          onClick={() => navigate('/dashboard')}
        >
          Dashboard
        </button>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/groups/:id" element={<GroupDetail />} />
      </Routes>
    </BrowserRouter>
  )
}
