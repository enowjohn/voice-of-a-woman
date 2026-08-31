import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../utils/api'

function ReportForm() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    type: 'domestic_violence',
    description: '',
    location: '',
    isAnonymous: true
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await axios.post(`${API_URL}/api/reports`, formData)
      setSuccess(true)
      
      // Create a chat room for this report
      const roomId = `report-${response.data._id}`
      
      setTimeout(() => {
        navigate(`/chat/${roomId}`)
      }, 2000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit report. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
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
          <div className="card success" style={{ textAlign: 'center', padding: '40px' }}>
            <h2>Report Submitted Successfully</h2>
            <p style={{ marginTop: '16px' }}>
              Your report has been submitted anonymously. A coach will be assigned to help you.
              Redirecting to chat...
            </p>
          </div>
        </div>
      </div>
    )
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
          </nav>
        </div>
      </header>
      <div className="container">
        <div className="card">
          <img 
            src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=200&fit=crop" 
            alt="Safe reporting" 
            className="section-image"
          />
          <h1 style={{ color: '#2c3e50', marginBottom: '24px' }}>
            Anonymous Report
          </h1>
          <p style={{ marginBottom: '24px', color: '#666' }}>
            Your identity will remain protected. Share what you're comfortable with.
          </p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Type of Incident
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="input"
              required
            >
              <option value="domestic_violence">Domestic Violence</option>
              <option value="harassment">Harassment</option>
              <option value="discrimination">Discrimination</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input"
              rows="6"
              placeholder="Describe what happened..."
              required
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Location (City/Region)
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="input"
              placeholder="e.g., Yaoundé, Cameroon"
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                name="isAnonymous"
                checked={formData.isAnonymous}
                onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
              />
              <span>Keep this report anonymous</span>
            </label>
          </div>

          <button
            type="submit"
            className="button button-primary"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>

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

export default ReportForm