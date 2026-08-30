import { useState, useRef, useEffect } from 'react'

function VoiceRecorder({ onVoiceRecorded }) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      chunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        
        // Call the parent callback with the blob
        onVoiceRecorded(blob)

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
      setRecordingTime(0)

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)

    } catch (error) {
      console.error('Error accessing microphone:', error)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      {audioUrl && !isRecording && (
        <audio 
          controls 
          src={audioUrl}
          style={{ width: '200px' }}
          onEnded={() => setAudioUrl(null)}
        />
      )}
      
      <button
        type="button"
        onClick={isRecording ? stopRecording : startRecording}
        className={`button ${isRecording ? 'button-danger' : 'button-secondary'}`}
        style={{ 
          width: '48px', 
          height: '48px', 
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0
        }}
        title={isRecording ? 'Stop Recording' : 'Record Voice Message'}
      >
        {isRecording ? (
          <span style={{ fontSize: '20px' }}>⏹</span>
        ) : (
          <span style={{ fontSize: '20px' }}>🎤</span>
        )}
      </button>

      {isRecording && (
        <span style={{ fontSize: '12px', color: '#e74c3c', fontWeight: '600' }}>
          {formatTime(recordingTime)}
        </span>
      )}
    </div>
  )
}

export default VoiceRecorder