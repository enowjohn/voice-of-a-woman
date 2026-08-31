import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { SocketProvider } from './utils/SocketContext'
import Home from './pages/Home'
import ReportForm from './pages/ReportForm'
import CoachDashboard from './pages/CoachDashboard'
import Chat from './pages/Chat'
import ConferenceRoom from './pages/ConferenceRoom'
import EvidenceUpload from './pages/EvidenceUpload'
import InstantMessaging from './pages/InstantMessaging'
import NotificationBar from './components/NotificationBar'
import Login from './pages/Login'
import Contacts from './pages/Contacts'
import './index.css'

function App() {
  return (
    <SocketProvider>
      <Router>
        <div className="app">
          <NotificationBar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/report" element={<ReportForm />} />
            <Route path="/dashboard" element={<CoachDashboard />} />
            <Route path="/chat/:roomId" element={<Chat />} />
            <Route path="/conference" element={<ConferenceRoom />} />
            <Route path="/evidence" element={<EvidenceUpload />} />
            <Route path="/instant-messaging" element={<InstantMessaging />} />
            <Route path="/login" element={<Login />} />
            <Route path="/contacts" element={<Contacts />} />
          </Routes>
        </div>
      </Router>
    </SocketProvider>
  )
}

export default App