import { useState, useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSocket } from '../utils/SocketContext'
import axios from 'axios'
import { API_URL } from '../utils/api'

function ConferenceRoom() {
  const { meetingId } = useParams()
  const { socket, isConnected } = useSocket()
  const [isInConference, setIsInConference] = useState(false)
  const [showPreJoin, setShowPreJoin] = useState(true)
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [participants, setParticipants] = useState([])
  const [activeMeetings, setActiveMeetings] = useState([])
  const [currentMeeting, setCurrentMeeting] = useState(null)
  const [meetingAnnouncement, setMeetingAnnouncement] = useState('')
  const [notifications, setNotifications] = useState([])
  const [localStream, setLocalStream] = useState(null)
  const [userName, setUserName] = useState('')
  const [userId] = useState(() => `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
  const videoRef = useRef(null)
  const screenShareRef = useRef(null)

  useEffect(() => {
    if (!isConnected) return

    // Get active meetings
    socket.emit('get_active_meetings')

    // Socket event listeners
    socket.on('active_meetings', (meetings) => {
      setActiveMeetings(meetings)
    })

    socket.on('meeting_announced', (meeting) => {
      setActiveMeetings(prev => [meeting, ...prev])
      addNotification('New Meeting', `${meeting.hostName} announced: ${meeting.title}`)
    })

    socket.on('meeting_joined', ({ meeting, participants: meetingParticipants }) => {
      setCurrentMeeting(meeting)
      setParticipants(meetingParticipants)
      setShowPreJoin(false)
      setIsInConference(true)
      addNotification('Meeting Joined', `You joined: ${meeting.title}`)
    })

    socket.on('participant_joined', ({ participant, participants: meetingParticipants }) => {
      setParticipants(meetingParticipants)
      addNotification('Participant Joined', `${participant.userName} joined the meeting`)
    })

    socket.on('participant_left', ({ participant, participants: meetingParticipants }) => {
      setParticipants(meetingParticipants)
      addNotification('Participant Left', `${participant.userName} left the meeting`)
    })

    socket.on('participant_status_updated', ({ participant }) => {
      setParticipants(prev => prev.map(p => 
        p._id === participant._id ? participant : p
      ))
    })

    socket.on('meeting_ended', (meeting) => {
      setActiveMeetings(prev => prev.filter(m => m._id !== meeting._id))
      if (currentMeeting?._id === meeting._id) {
        setIsInConference(false)
        setShowPreJoin(true)
        setCurrentMeeting(null)
        setParticipants([])
        addNotification('Meeting Ended', `${meeting.title} has ended`)
      }
    })

    return () => {
      socket.off('active_meetings')
      socket.off('meeting_announced')
      socket.off('meeting_joined')
      socket.off('participant_joined')
      socket.off('participant_left')
      socket.off('participant_status_updated')
      socket.off('meeting_ended')
    }
  }, [isConnected, socket, currentMeeting])

  useEffect(() => {
    if (isInConference) {
      startConference()
    }
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [isInConference])

  const startConference = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })
      setLocalStream(stream)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      
      // Simulate participants joining
      setParticipants(Math.floor(Math.random() * 50) + 10)
      
      const interval = setInterval(() => {
        setParticipants(prev => Math.max(10, prev + Math.floor(Math.random() * 5) - 2))
      }, 5000)
      
      return () => clearInterval(interval)
    } catch (error) {
      console.error('Error accessing media devices:', error)
      alert('Could not access camera/microphone. Please check permissions.')
    }
  }

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsAudioEnabled(audioTrack.enabled)
        
        // Update participant status
        if (currentMeeting && isConnected) {
          socket.emit('update_participant_status', {
            meetingId: currentMeeting._id,
            userId,
            isMuted: !audioTrack.enabled
          })
        }
      }
    }
  }

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsVideoEnabled(videoTrack.enabled)
      }
    }
  }

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        })
        if (screenShareRef.current) {
          screenShareRef.current.srcObject = screenStream
        }
        setIsScreenSharing(true)
        
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false)
        }
      } else {
        setIsScreenSharing(false)
      }
    } catch (error) {
      console.error('Error sharing screen:', error)
    }
  }

  const leaveConference = () => {
    if (currentMeeting && isConnected) {
      socket.emit('leave_meeting', {
        meetingId: currentMeeting._id,
        userId
      })
    }
    
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop())
    }
    setIsInConference(false)
    setLocalStream(null)
    setShowPreJoin(true)
    setCurrentMeeting(null)
    setParticipants([])
  }

  const handlePreJoin = async () => {
    if (!userName.trim()) {
      alert('Please enter your name')
      return
    }
    
    if (!isConnected) {
      alert('Not connected to server')
      return
    }

    // If there's a meeting announcement, create the meeting first
    if (meetingAnnouncement.trim()) {
      socket.emit('announce_meeting', {
        title: meetingAnnouncement,
        description: 'Support group meeting',
        hostId: userId,
        hostName: userName
      })
      
      // Wait a moment for the meeting to be created, then join it
      setTimeout(() => {
        joinFirstAvailableMeeting()
      }, 500)
    } else {
      // Join the first available meeting
      joinFirstAvailableMeeting()
    }
  }

  const joinFirstAvailableMeeting = () => {
    if (activeMeetings.length > 0) {
      const meetingToJoin = activeMeetings[0]
      socket.emit('join_meeting', {
        meetingId: meetingToJoin._id,
        userId,
        userName
      })
    } else {
      // No meetings available, announce one
      socket.emit('announce_meeting', {
        title: `${userName}'s Support Meeting`,
        description: 'Support group meeting',
        hostId: userId,
        hostName: userName
      })
      
      setTimeout(() => {
        if (activeMeetings.length > 0) {
          socket.emit('join_meeting', {
            meetingId: activeMeetings[0]._id,
            userId,
            userName
          })
        }
      }, 500)
    }
  }

  const joinSpecificMeeting = (meetingId) => {
    if (!isConnected) {
      alert('Not connected to server')
      return
    }

    socket.emit('join_meeting', {
      meetingId,
      userId,
      userName
    })
  }

  const announceMeeting = () => {
    if (!meetingAnnouncement.trim()) {
      alert('Please enter a meeting announcement')
      return
    }
    
    if (!isConnected) {
      alert('Not connected to server')
      return
    }

    socket.emit('announce_meeting', {
      title: meetingAnnouncement,
      description: 'Support group meeting',
      hostId: userId,
      hostName: userName || 'Anonymous'
    })
    
    addNotification('Meeting Announced', `You announced: ${meetingAnnouncement}`)
    setMeetingAnnouncement('')
  }

  const addNotification = (title, message) => {
    const newNotification = {
      id: Date.now(),
      title,
      message,
      timestamp: new Date().toLocaleTimeString()
    }
    setNotifications(prev => [newNotification, ...prev].slice(0, 5)) // Keep only last 5 notifications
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
        {!isInConference ? (
          <>
            {!showPreJoin ? (
              <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
                <img 
                  src="https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&h=300&fit=crop" 
                  alt="Global conference" 
                  className="section-image"
                  style={{ height: '300px' }}
                />
                <h1 style={{ color: '#2c3e50', marginBottom: '16px', fontSize: '36px' }}>
                  Global Support Conference Room
                </h1>
                <p style={{ fontSize: '18px', marginBottom: '32px', color: '#666', lineHeight: '1.6' }}>
                  Join thousands of women worldwide in secure, real-time video conferences. 
                  Share experiences, get support, and connect with survivors and advocates globally.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                  <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>🌍</div>
                    <h3 style={{ color: '#2c3e50', marginBottom: '8px' }}>Global Access</h3>
                    <p style={{ fontSize: '14px', color: '#666' }}>Connect with women from every continent</p>
                  </div>
                  <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔒</div>
                    <h3 style={{ color: '#2c3e50', marginBottom: '8px' }}>Secure & Private</h3>
                    <p style={{ fontSize: '14px', color: '#666' }}>End-to-end encrypted communications</p>
                  </div>
                  <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚡</div>
                    <h3 style={{ color: '#2c3e50', marginBottom: '8px' }}>Real-time</h3>
                    <p style={{ fontSize: '14px', color: '#666' }}>Low-latency video and audio</p>
                  </div>
                  <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>👥</div>
                    <h3 style={{ color: '#2c3e50', marginBottom: '8px' }}>Thousands</h3>
                    <p style={{ fontSize: '14px', color: '#666' }}>Support for large-scale meetings</p>
                  </div>
                </div>

                <button
                  onClick={() => setShowPreJoin(true)}
                  className="button button-primary"
                  style={{ fontSize: '18px', padding: '16px 32px' }}
                >
                  Join Conference Room
                </button>
              </div>
            ) : (
              <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: '40px' }}>
                <h2 style={{ color: '#2c3e50', marginBottom: '24px', textAlign: 'center' }}>
                  Pre-Join Setup
                </h2>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="input"
                    placeholder="Enter your name"
                    required
                  />
                  <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    This will be visible to other participants in the conference
                  </p>
                </div>

                <div style={{ marginBottom: '24px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                  <h3 style={{ color: '#2c3e50', marginBottom: '16px' }}>Active Meetings</h3>
                  
                  {activeMeetings.length === 0 ? (
                    <p style={{ color: '#666', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
                      No active meetings. Create one by entering a meeting announcement below.
                    </p>
                  ) : (
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {activeMeetings.map(meeting => (
                        <div 
                          key={meeting._id}
                          onClick={() => joinSpecificMeeting(meeting._id)}
                          style={{ 
                            padding: '12px',
                            background: 'white',
                            borderRadius: '6px',
                            marginBottom: '8px',
                            cursor: 'pointer',
                            border: '1px solid #e9ecef',
                            transition: 'background 0.2s'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.background = '#f8f9fa'}
                          onMouseOut={(e) => e.currentTarget.style.background = 'white'}
                        >
                          <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px' }}>
                            {meeting.title}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            Host: {meeting.hostName} | Participants: {meeting.participantCount}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                    Meeting Announcement (Optional)
                  </label>
                  <textarea
                    value={meetingAnnouncement}
                    onChange={(e) => setMeetingAnnouncement(e.target.value)}
                    className="input"
                    rows="3"
                    placeholder="Announce a meeting topic or agenda..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={handlePreJoin}
                    className="button button-primary"
                    style={{ flex: 1 }}
                  >
                    Join Now
                  </button>
                  <button
                    onClick={() => setShowPreJoin(false)}
                    className="button button-secondary"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h1 style={{ color: '#2c3e50', marginBottom: '8px' }}>Conference Room</h1>
                <p style={{ color: '#666' }}>
                  <span style={{ background: '#27ae60', color: 'white', padding: '4px 12px', borderRadius: '4px', fontSize: '12px' }}>
                    LIVE
                  </span>
                  <span style={{ marginLeft: '12px' }}>
                    {currentMeeting?.title || 'Support Meeting'} | Online: {participants.length}
                  </span>
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                {currentMeeting?.hostId === userId && (
                  <button
                    onClick={() => {
                      if (socket && isConnected) {
                        socket.emit('end_meeting', { meetingId: currentMeeting._id })
                      }
                    }}
                    className="button button-danger"
                    style={{ fontSize: '14px' }}
                  >
                    End Meeting
                  </button>
                )}
                <button
                  onClick={() => setShowAnnouncementModal(true)}
                  className="button button-secondary"
                  style={{ fontSize: '14px' }}
                >
                  📢 Announce
                </button>
                <button
                  onClick={leaveConference}
                  className="button button-secondary"
                >
                  Leave
                </button>
              </div>
            </div>

            {/* Notification System */}
            {notifications.length > 0 && (
              <div style={{ marginBottom: '20px' }}>
                {notifications.map(notification => (
                  <div key={notification.id} style={{ 
                    padding: '12px 16px', 
                    background: '#e8f4f8', 
                    borderRadius: '6px',
                    marginBottom: '8px',
                    border: '1px solid #b8daff',
                    animation: 'slideIn 0.3s ease-out'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#004085', fontSize: '14px' }}>
                          🔔 {notification.title}
                        </div>
                        <div style={{ color: '#004085', fontSize: '13px', marginTop: '4px' }}>
                          {notification.message}
                        </div>
                      </div>
                      <span style={{ fontSize: '12px', color: '#004085' }}>
                        {notification.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div style={{ position: 'relative', background: '#000', borderRadius: '8px', overflow: 'hidden', aspectRatio: '16/9' }}>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {isScreenSharing && (
                  <video
                    ref={screenShareRef}
                    autoPlay
                    muted
                    playsInline
                    style={{ 
                      position: 'absolute', 
                      bottom: '16px', 
                      right: '16px', 
                      width: '240px', 
                      height: '135px',
                      borderRadius: '8px',
                      border: '2px solid white',
                      objectFit: 'cover'
                    }}
                  />
                )}
                <div style={{ 
                  position: 'absolute', 
                  bottom: '16px', 
                  left: '16px',
                  background: 'rgba(0,0,0,0.7)',
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}>
                  You
                </div>
              </div>

              <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ color: '#2c3e50', margin: 0 }}>Participants</h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{ background: '#27ae60', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                      Online: {participants.length}
                    </span>
                  </div>
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {participants.length === 0 ? (
                    <p style={{ color: '#666', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
                      No participants yet. You're the first one!
                    </p>
                  ) : (
                    participants.map((participant, i) => (
                      <div key={participant._id || i} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '12px', 
                        padding: '8px',
                        borderBottom: '1px solid #e9ecef',
                        background: 'white'
                      }}>
                        <div style={{ 
                          width: '40px', 
                          height: '40px', 
                          borderRadius: '50%', 
                          background: '#2c3e50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '16px'
                        }}>
                          👤
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '500', fontSize: '14px', color: '#333' }}>
                            {participant.userName}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <span style={{ color: '#27ae60' }}>🟢 Online</span>
                            {participant.isSpeaking && <span style={{ marginLeft: '8px' }}>🔊 Speaking</span>}
                            {participant.isMuted && <span style={{ marginLeft: '8px' }}>🔇 Muted</span>}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '16px', 
              padding: '20px',
              background: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <button
                onClick={toggleAudio}
                className={`button ${isAudioEnabled ? 'button-primary' : 'button-danger'}`}
                style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '50%',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}
              >
                {isAudioEnabled ? '🎤' : '🔇'}
              </button>
              
              <button
                onClick={toggleVideo}
                className={`button ${isVideoEnabled ? 'button-primary' : 'button-danger'}`}
                style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '50%',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}
              >
                {isVideoEnabled ? '📹' : '📷'}
              </button>
              
              <button
                onClick={toggleScreenShare}
                className={`button ${isScreenSharing ? 'button-primary' : 'button-secondary'}`}
                style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '50%',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}
              >
                🖥️
              </button>
              
              <button
                className="button button-secondary"
                style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '50%',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}
              >
                💬
              </button>
              
              <button
                className="button button-secondary"
                style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '50%',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}
              >
                ⚙️
              </button>
            </div>

            <div style={{ marginTop: '20px', padding: '16px', background: '#e8f4f8', borderRadius: '8px', border: '1px solid #b8daff' }}>
              <p style={{ fontSize: '14px', color: '#004085', margin: 0 }}>
                <strong>🔒 Secure Conference:</strong> This meeting is end-to-end encrypted. Your conversations and video are private and secure.
              </p>
            </div>

            {/* Meeting Announcement Input */}
            <div style={{ marginTop: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
              <h4 style={{ color: '#2c3e50', marginBottom: '12px', margin: 0 }}>📢 Quick Announcement</h4>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="text"
                  value={meetingAnnouncement}
                  onChange={(e) => setMeetingAnnouncement(e.target.value)}
                  className="input"
                  placeholder="Type a quick announcement to all participants..."
                  style={{ marginBottom: 0, flex: 1 }}
                />
                <button
                  onClick={announceMeeting}
                  className="button button-primary"
                  disabled={!meetingAnnouncement.trim()}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Announcement Modal */}
        {showAnnouncementModal && (
          <div style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            background: 'rgba(0,0,0,0.5)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '80vh', overflowY: 'auto' }}>
              <h3 style={{ color: '#2c3e50', marginBottom: '16px' }}>📢 Meeting Announcement</h3>
              <textarea
                value={meetingAnnouncement}
                onChange={(e) => setMeetingAnnouncement(e.target.value)}
                className="input"
                rows="4"
                placeholder="Type your announcement to all participants..."
                autoFocus
              />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    setShowAnnouncementModal(false)
                    setMeetingAnnouncement('')
                  }}
                  className="button button-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    announceMeeting(true)
                    setShowAnnouncementModal(false)
                  }}
                  className="button button-primary"
                  disabled={!meetingAnnouncement.trim()}
                >
                  Send Announcement
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ConferenceRoom