import { createContext, useContext, useState, useEffect } from 'react'
import { io } from 'socket.io-client'

const SocketContext = createContext()

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Use Render backend URL for production, localhost for development
    const socketUrl = window.location.hostname === 'localhost' 
      ? 'http://localhost:5000' 
      : 'https://voice-of-a-woman-backend.onrender.com'
    
    const socketInstance = io(socketUrl, {
      transports: ['websocket', 'polling']
    })

    socketInstance.on('connect', () => {
      setIsConnected(true)
      console.log('Connected to socket server')
    })

    socketInstance.on('disconnect', () => {
      setIsConnected(false)
      console.log('Disconnected from socket server')
    })

    socketInstance.on('connect_error', (error) => {
      console.error('Socket connection error:', error)
      setIsConnected(false)
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [])

  const joinRoom = (roomId) => {
    if (socket) {
      socket.emit('join_room', roomId)
    }
  }

  const sendMessage = (data) => {
    if (socket) {
      socket.emit('send_message', data)
    }
  }

  const value = {
    socket,
    isConnected,
    joinRoom,
    sendMessage
  }

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  )
}