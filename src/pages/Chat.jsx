import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useSocket } from '../utils/SocketContext'
import axios from 'axios'
import VoiceRecorder from '../components/VoiceRecorder'
import { API_URL } from '../utils/api'

function Chat() {
  const { roomId } = useParams()
  const { socket, isConnected, joinRoom, sendMessage } = useSocket()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [user, setUser] = useState({ id: 'user1', name: 'Anonymous User' })
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (isConnected && roomId) {
      joinRoom(roomId)
      fetchMessages()
    }
  }, [isConnected, roomId])

  useEffect(() => {
    if (socket) {
      socket.on('receive_message', (data) => {
        setMessages(prev => [...prev, data])
      })

      return () => {
        socket.off('receive_message')
      }
    }
  }, [socket])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/messages/${roomId}`)
      setMessages(response.data)
    } catch (error) {
      console.error('Error fetching messages:', error)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    const messageData = {
      roomId,
      senderId: user.id,
      senderName: user.name,
      content: newMessage,
      timestamp: new Date().toISOString()
    }

    try {
      // Save to database
      await axios.post(`${API_URL}/api/messages`, messageData)
      
      // Send via socket
      sendMessage(messageData)
      
      // Update local state
      setMessages(prev => [...prev, messageData])
      setNewMessage('')
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const handleVoiceMessage = async (audioBlob) => {
    try {
      // Create FormData for upload
      const formData = new FormData()
      formData.append('audio', audioBlob)
      formData.append('roomId', roomId)
      formData.append('senderId', user.id)
      formData.append('senderName', user.name)

      // Upload to server
      const response = await axios.post(`${API_URL}/api/messages/voice`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      const messageData = {
        roomId,
        senderId: user.id,
        senderName: user.name,
        audioUrl: response.data.audioUrl,
        isVoiceMessage: true,
        timestamp: new Date().toISOString()
      }

      // Send via socket
      sendMessage(messageData)
      
      // Update local state
      setMessages(prev => [...prev, messageData])
    } catch (error) {
      console.error('Error sending voice message:', error)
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
            src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&h=200&fit=crop" 
            alt="Secure communication" 
            className="section-image"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h1 style={{ color: '#2c3e50' }}>
              Secure Chat
            </h1>
            <Link to="/" className="button button-secondary">
              Leave Chat
            </Link>
          </div>

        <div style={{ marginBottom: '12px', fontSize: '14px', color: '#666' }}>
          {isConnected ? (
            <span style={{ color: '#27ae60' }}>● Connected</span>
          ) : (
            <span style={{ color: '#e74c3c' }}>● Connecting...</span>
          )}
          <span style={{ marginLeft: '12px' }}>Room: {roomId}</span>
        </div>

        <div style={{ 
          height: '400px', 
          overflowY: 'auto', 
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '16px',
          background: '#f9f9f9'
        }}>
          {messages.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', marginTop: '100px' }}>
              No messages yet. Start the conversation.
            </p>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: msg.senderId === user.id ? 'flex-end' : 'flex-start',
                  marginBottom: '12px'
                }}
              >
                <div
                  style={{
                    maxWidth: '70%',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: msg.senderId === user.id ? '#2c3e50' : '#e9ecef',
                    color: msg.senderId === user.id ? 'white' : '#333'
                  }}
                >
                  <div style={{ fontSize: '12px', marginBottom: '4px', opacity: 0.8 }}>
                    {msg.senderName}
                  </div>
                  
                  {msg.isVoiceMessage ? (
                    <audio controls style={{ maxWidth: '200px' }}>
                      <source src={msg.audioUrl} type="audio/webm" />
                      Your browser does not support audio.
                    </audio>
                  ) : (
                    <div style={{ lineHeight: '1.4' }}>
                      {msg.content}
                    </div>
                  )}
                  
                  <div style={{ fontSize: '10px', marginTop: '4px', opacity: 0.7 }}>
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="input"
              rows="2"
              style={{ marginBottom: 0 }}
            />
          </div>
          
          <VoiceRecorder onVoiceRecorded={handleVoiceMessage} />
          
          <button
            type="submit"
            className="button button-primary"
            disabled={!isConnected}
            style={{ height: '48px' }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
    </div>
  )
}

export default Chat