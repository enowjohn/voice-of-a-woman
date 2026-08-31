import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../utils/api'

function InstantMessaging() {
  const [message, setMessage] = useState('')
  const [recipientPhone, setRecipientPhone] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sentMessages, setSentMessages] = useState([])

  const handleSendMessage = async (method) => {
    if (!message.trim()) {
      alert('Please enter a message')
      return
    }

    setSending(true)

    try {
      let result
      if (method === 'sms' || method === 'both') {
        if (!recipientPhone) {
          alert('Please enter recipient phone number')
          setSending(false)
          return
        }
        result = await axios.post(`${API_URL}/api/external-messaging/sms`, {
          to: recipientPhone,
          message: message
        })
      }

      if (method === 'email' || method === 'both') {
        if (!recipientEmail) {
          alert('Please enter recipient email')
          setSending(false)
          return
        }
        result = await axios.post(`${API_URL}/api/external-messaging/email`, {
          to: recipientEmail,
          subject: 'Voice of a Woman - New Message',
          text: message
        })
      }

      setSentMessages([
        ...sentMessages,
        {
          id: Date.now(),
          method,
          recipient: method === 'sms' ? recipientPhone : recipientEmail,
          message,
          timestamp: new Date().toLocaleString(),
          status: result.data.success ? 'sent' : 'failed'
        }
      ])

      setMessage('')
      setRecipientPhone('')
      setRecipientEmail('')
    } catch (error) {
      console.error('Error sending message:', error)
      alert('Failed to send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">Voice of a Woman</Link>
          <nav className="nav-links">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/report" className="nav-link">Report</Link>
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/conference" className="nav-link">Conference</Link>
            <Link to="/instant-messaging" className="nav-link">Instant Messaging</Link>
            <Link to="/evidence" className="nav-link">Evidence</Link>
          </nav>
        </div>
      </header>

      <div className="container">
        <div className="card">
          <img 
            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=200&fit=crop" 
            alt="Instant messaging" 
            className="section-image"
          />
          <h1 style={{ color: '#2c3e50', marginBottom: '16px' }}>
            Instant Messaging
          </h1>
          <p style={{ marginBottom: '24px', color: '#666', lineHeight: '1.6' }}>
            Send instant messages via SMS and Email to connect with support persons anywhere in the world.
            Get fast responses when you need help the most.
          </p>

          <div style={{ 
            padding: '24px', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            marginBottom: '24px'
          }}>
            <h3 style={{ color: '#2c3e50', marginBottom: '16px' }}>Send Instant Message</h3>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Recipient Phone Number
              </label>
              <input
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                className="input"
                placeholder="+237 6XX XXX XXX"
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Recipient Email Address
              </label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="input"
                placeholder="recipient@example.com"
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Your Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="input"
                rows="4"
                placeholder="Type your message here..."
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => handleSendMessage('sms')}
                disabled={sending}
                className="button button-primary"
                style={{ flex: 1, minWidth: '120px' }}
              >
                📱 Send SMS
              </button>
              <button
                onClick={() => handleSendMessage('email')}
                disabled={sending}
                className="button button-primary"
                style={{ flex: 1, minWidth: '120px' }}
              >
                📧 Send Email
              </button>
              <button
                onClick={() => handleSendMessage('both')}
                disabled={sending}
                className="button button-primary"
                style={{ flex: 1, minWidth: '120px' }}
              >
                📱📧 Send Both
              </button>
            </div>
          </div>

          {sentMessages.length > 0 && (
            <div style={{ 
              padding: '24px', 
              background: '#f8f9fa', 
              borderRadius: '8px'
            }}>
              <h3 style={{ color: '#2c3e50', marginBottom: '16px' }}>Sent Messages</h3>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {sentMessages.map((msg) => (
                  <div key={msg.id} style={{ 
                    padding: '12px', 
                    background: 'white', 
                    borderRadius: '6px',
                    marginBottom: '8px',
                    border: '1px solid #e9ecef'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ 
                        background: msg.method === 'sms' ? '#9b59b6' : msg.method === 'email' ? '#e74c3c' : '#3498db',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}>
                        {msg.method === 'sms' ? '📱 SMS' : msg.method === 'email' ? '📧 Email' : '📱📧 Both'}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ 
                          background: msg.status === 'sent' ? '#2ecc71' : '#e74c3c',
                          color: 'white',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '12px'
                        }}>
                          {msg.status === 'sent' ? '✓ Sent' : '✗ Failed'}
                        </span>
                        <span style={{ fontSize: '12px', color: '#666' }}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                    <div style={{ fontSize: '14px', color: '#333', marginBottom: '4px' }}>
                      <strong>To:</strong> {msg.recipient}
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                      {msg.message}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '24px', padding: '16px', background: '#e8f4f8', borderRadius: '8px', border: '1px solid #b8daff' }}>
            <h4 style={{ color: '#004085', marginBottom: '12px', margin: 0 }}>ℹ️ How It Works</h4>
            <ul style={{ color: '#004085', fontSize: '14px', lineHeight: '1.6', paddingLeft: '20px' }}>
              <li>Set up your contact information to receive responses</li>
              <li>Enter recipient's phone number and/or email</li>
              <li>Type your message and choose delivery method</li>
              <li>Messages are sent instantly via SMS and/or Email</li>
              <li>Get fast responses from support persons worldwide</li>
            </ul>
          </div>

          <div style={{ marginTop: '16px', textAlign: 'center' }}>
            <Link to="/" className="button button-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InstantMessaging