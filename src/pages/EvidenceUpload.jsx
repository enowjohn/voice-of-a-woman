import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../utils/api'

function EvidenceUpload() {
  const [reportId, setReportId] = useState('')
  const [file, setFile] = useState(null)
  const [description, setDescription] = useState('')
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [uploadedEvidence, setUploadedEvidence] = useState([])

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'video/mp4', 'video/mov', 'video/avi', 'video/webm']
      if (!validTypes.includes(selectedFile.type)) {
        setError('Only images (JPEG, PNG, GIF) and videos (MP4, MOV, AVI, WebM) are allowed')
        setFile(null)
        setPreview(null)
        return
      }

      // Validate file size (50MB max)
      if (selectedFile.size > 50 * 1024 * 1024) {
        setError('File size must be less than 50MB')
        setFile(null)
        setPreview(null)
        return
      }

      setFile(selectedFile)
      setError('')

      // Create preview
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setPreview(reader.result)
        }
        reader.readAsDataURL(selectedFile)
      } else if (selectedFile.type.startsWith('video/')) {
        const videoUrl = URL.createObjectURL(selectedFile)
        setPreview(videoUrl)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !reportId) {
      setError('Please select a file and provide a report ID')
      return
    }

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('evidence', file)
      formData.append('reportId', reportId)
      formData.append('description', description)

      const response = await axios.post(`${API_URL}/api/evidence`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setUploadedEvidence([...uploadedEvidence, response.data])
      setSuccess(true)
      setFile(null)
      setPreview(null)
      setDescription('')
      
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload evidence. Please try again.')
    } finally {
      setUploading(false)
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
            src="https://images.unsplash.com/photo-1555664424-778a69032054?w=800&h=200&fit=crop" 
            alt="Secure evidence documentation" 
            className="section-image"
          />
          <h1 style={{ color: '#2c3e50', marginBottom: '16px' }}>
            Evidence Upload
          </h1>
          <p style={{ marginBottom: '24px', color: '#666', lineHeight: '1.6' }}>
            Safely upload photos or videos as evidence of violence or abuse. 
            Your files are securely stored and can only be accessed by authorized support staff.
          </p>

          <div style={{ 
            padding: '16px', 
            background: '#fff3cd', 
            borderRadius: '8px', 
            marginBottom: '24px',
            border: '1px solid #ffc107'
          }}>
            <h3 style={{ color: '#856404', marginBottom: '8px', fontSize: '16px' }}>⚠️ Important Notice</h3>
            <ul style={{ color: '#856404', fontSize: '14px', lineHeight: '1.6', paddingLeft: '20px' }}>
              <li>Only upload evidence you are comfortable sharing</li>
              <li>Files are encrypted and securely stored</li>
              <li>Maximum file size: 50MB</li>
              <li>Supported formats: JPEG, PNG, GIF, MP4, MOV, AVI, WebM</li>
              <li>Your safety is the priority - only share what feels safe</li>
            </ul>
          </div>

          {error && <div className="error">{error}</div>}
          {success && <div className="success">Evidence uploaded successfully!</div>}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Report ID *
              </label>
              <input
                type="text"
                value={reportId}
                onChange={(e) => setReportId(e.target.value)}
                className="input"
                placeholder="Enter your report ID (e.g., from your confirmation)"
                required
              />
              <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                If you don't have a report ID, please submit a report first.
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Upload Evidence (Photo/Video) *
              </label>
              <div style={{ 
                border: '2px dashed #ddd', 
                borderRadius: '8px', 
                padding: '40px', 
                textAlign: 'center',
                cursor: 'pointer',
                background: preview ? '#f8f9fa' : 'white'
              }}>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*,video/*"
                  style={{ display: 'none' }}
                  id="evidence-upload"
                />
                <label htmlFor="evidence-upload" style={{ cursor: 'pointer' }}>
                  {preview ? (
                    <div>
                      {file?.type.startsWith('image/') ? (
                        <img 
                          src={preview} 
                          alt="Preview" 
                          style={{ 
                            maxWidth: '100%', 
                            maxHeight: '300px', 
                            borderRadius: '8px',
                            marginBottom: '16px'
                          }} 
                        />
                      ) : (
                        <video 
                          src={preview} 
                          controls 
                          style={{ 
                            maxWidth: '100%', 
                            maxHeight: '300px', 
                            borderRadius: '8px',
                            marginBottom: '16px'
                          }} 
                        />
                      )}
                      <p style={{ color: '#2c3e50', fontWeight: '500' }}>
                        {file?.name}
                      </p>
                      <p style={{ fontSize: '12px', color: '#666' }}>
                        Click to change file
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
                      <p style={{ color: '#666', marginBottom: '8px' }}>
                        Click to upload or drag and drop
                      </p>
                      <p style={{ fontSize: '12px', color: '#999' }}>
                        Images (JPEG, PNG, GIF) or Videos (MP4, MOV, AVI, WebM)
                      </p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input"
                rows="4"
                placeholder="Describe what this evidence shows..."
              />
            </div>

            <button
              type="submit"
              className="button button-primary"
              disabled={uploading || !file}
              style={{ width: '100%' }}
            >
              {uploading ? 'Uploading...' : 'Upload Evidence'}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <Link to="/report" className="button button-secondary">
              Submit New Report
            </Link>
          </div>
        </div>

        {uploadedEvidence.length > 0 && (
          <div className="card">
            <h2 style={{ color: '#2c3e50', marginBottom: '16px' }}>Uploaded Evidence</h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              {uploadedEvidence.map((evidence, index) => (
                <div key={index} style={{ 
                  padding: '16px', 
                  background: '#f8f9fa', 
                  borderRadius: '8px',
                  border: '1px solid #e9ecef'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '500', marginBottom: '4px' }}>
                        {evidence.fileType === 'image' ? '📷' : '🎥'} {evidence.fileName}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        Uploaded: {new Date(evidence.uploadedAt).toLocaleString()}
                      </div>
                      {evidence.description && (
                        <div style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
                          {evidence.description}
                        </div>
                      )}
                    </div>
                    <span style={{ 
                      background: evidence.isVerified ? '#27ae60' : '#f39c12',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {evidence.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EvidenceUpload