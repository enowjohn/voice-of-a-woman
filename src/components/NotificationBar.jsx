import { useState, useEffect } from 'react'
import { useSocket } from '../utils/SocketContext'

function NotificationBar() {
  const { socket, isConnected } = useSocket()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isConnected) return

    // Listen for new messages
    socket.on('new_message_notification', (data) => {
      addNotification({
        id: Date.now(),
        type: 'message',
        title: 'New Message',
        message: `${data.senderName}: ${data.content?.substring(0, 50) || 'Voice message'}`,
        timestamp: new Date().toLocaleTimeString(),
        roomId: data.roomId
      })
    })

    // Listen for meeting announcements
    socket.on('meeting_announced', (data) => {
      addNotification({
        id: Date.now(),
        type: 'meeting',
        title: 'New Meeting',
        message: `${data.hostName} announced: ${data.title}`,
        timestamp: new Date().toLocaleTimeString()
      })
    })

    // Listen for participant joins
    socket.on('participant_joined', (data) => {
      addNotification({
        id: Date.now(),
        type: 'participant',
        title: 'Participant Joined',
        message: `${data.participant.userName} joined the meeting`,
        timestamp: new Date().toLocaleTimeString()
      })
    })

    return () => {
      socket.off('new_message_notification')
      socket.off('meeting_announced')
      socket.off('participant_joined')
    }
  }, [isConnected, socket])

  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev].slice(0, 10)) // Keep last 10
    setUnreadCount(prev => prev + 1)
  }

  const markAsRead = () => {
    setUnreadCount(0)
  }

  const clearNotifications = () => {
    setNotifications([])
    setUnreadCount(0)
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'message': return '💬'
      case 'meeting': return '📢'
      case 'participant': return '👤'
      case 'sms': return '📱'
      case 'email': return '📧'
      default: return '🔔'
    }
  }

  const getNotificationColor = (type) => {
    switch (type) {
      case 'message': return '#3498db'
      case 'meeting': return '#e67e22'
      case 'participant': return '#27ae60'
      case 'sms': return '#9b59b6'
      case 'email': return '#e74c3c'
      default: return '#95a5a6'
    }
  }

  return (
    <div style={{ position: 'fixed', top: '80px', right: '20px', zIndex: 1000 }}>
      {/* Notification Bell */}
      <div
        onClick={() => {
          setIsOpen(!isOpen)
          if (isOpen) markAsRead()
        }}
        style={{
          position: 'relative',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: '#2c3e50',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '24px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          transition: 'transform 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            background: '#e74c3c',
            color: 'white',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            fontWeight: 'bold',
            border: '2px solid white'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </div>

      {/* Notification Panel */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '60px',
          right: '0',
          width: '350px',
          maxHeight: '500px',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          overflow: 'hidden',
          animation: 'slideIn 0.3s ease-out'
        }}>
          <div style={{
            padding: '16px',
            borderBottom: '1px solid #e9ecef',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '16px' }}>
              Notifications
            </h3>
            <button
              onClick={clearNotifications}
              style={{
                background: 'none',
                border: 'none',
                color: '#666',
                cursor: 'pointer',
                fontSize: '12px',
                padding: '4px 8px'
              }}
            >
              Clear All
            </button>
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#999' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔔</div>
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  style={{
                    padding: '16px',
                    borderBottom: '1px solid #f0f0f0',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = '#f8f9fa'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'white'}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: getNotificationColor(notification.type),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      flexShrink: 0
                    }}>
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '14px', color: '#333', marginBottom: '4px' }}>
                        {notification.title}
                      </div>
                      <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>
                        {notification.message}
                      </div>
                      <div style={{ fontSize: '11px', color: '#999' }}>
                        {notification.timestamp}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBar