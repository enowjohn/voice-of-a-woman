import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../utils/api'

function Contacts() {
  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'))
    if (!user) {
      navigate('/login')
      return
    }
    setCurrentUser(user)
    fetchUsers()
  }, [navigate])

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/auth/users`)
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const startChat = (userId) => {
    const roomId = [currentUser.id, userId].sort().join('_')
    navigate(`/chat/${roomId}`)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <div>
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">Voice of a Woman</Link>
          <nav className="nav-links">
            <Link to="/login" className="nav-link">Login</Link>
            <button
              onClick={handleLogout}
              style={{ 
                background: 'none', 
                border: 'none', 
                color: '#666', 
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <div className="container">
        <div className="card">
          <h2 style={{ color: '#2c3e50', marginBottom: '24px' }}>
            Contacts
          </h2>

          {currentUser && (
            <div style={{ 
              padding: '16px', 
              background: '#f8f9fa', 
              borderRadius: '8px',
              marginBottom: '24px'
            }}>
              <p style={{ margin: 0, color: '#666' }}>
                Logged in as: <strong>{currentUser.name}</strong> ({currentUser.email})
              </p>
            </div>
          )}

          <div style={{ display: 'grid', gap: '12px' }}>
            {users
              .filter(user => user.id !== currentUser?.id)
              .map(user => (
                <div
                  key={user.id}
                  onClick={() => startChat(user.id)}
                  style={{
                    padding: '16px',
                    background: 'white',
                    border: '1px solid #e9ecef',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#f8f9fa'}
                  onMouseLeave={(e) => e.target.style.background = 'white'}
                >
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: '#3498db',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    fontWeight: 'bold'
                  }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', color: '#2c3e50' }}>
                      {user.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {user.email}
                    </div>
                  </div>
                  <div style={{ color: '#3498db' }}>
                    💬
                  </div>
                </div>
              ))}
          </div>

          {users.filter(user => user.id !== currentUser?.id).length === 0 && (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px', 
              color: '#666' 
            }}>
              No other users available. Share this app with friends to start chatting!
            </div>
          )}

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <Link to="/" className="button button-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contacts