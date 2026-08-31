import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../utils/api'

function CoachDashboard() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/reports`)
      setReports(response.data)
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateReportStatus = async (reportId, status) => {
    try {
      await axios.patch(`${API_URL}/api/reports/${reportId}`, { status })
      fetchReports()
    } catch (error) {
      console.error('Error updating report:', error)
    }
  }

  const filteredReports = reports.filter(report => {
    if (filter === 'all') return true
    return report.status === filter
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#f39c12'
      case 'assigned': return '#3498db'
      case 'resolved': return '#27ae60'
      default: return '#95a5a6'
    }
  }

  if (loading) {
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
        <div className="loading">Loading reports...</div>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ color: '#2c3e50' }}>Coach Dashboard</h1>
          <Link to="/" className="button button-secondary">
            Back to Home
          </Link>
        </div>

      <div className="card">
        <img 
          src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&h=200&fit=crop" 
          alt="Professional coaching" 
          className="section-image"
        />
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button
            className={`button ${filter === 'all' ? 'button-primary' : 'button-secondary'}`}
            onClick={() => setFilter('all')}
            style={filter === 'all' ? { background: '#2c3e50', borderColor: '#2c3e50' } : {}}
          >
            All ({reports.length})
          </button>
          <button
            className={`button ${filter === 'pending' ? 'button-primary' : 'button-secondary'}`}
            onClick={() => setFilter('pending')}
            style={filter === 'pending' ? { background: '#2c3e50', borderColor: '#2c3e50' } : {}}
          >
            Pending ({reports.filter(r => r.status === 'pending').length})
          </button>
          <button
            className={`button ${filter === 'assigned' ? 'button-primary' : 'button-secondary'}`}
            onClick={() => setFilter('assigned')}
            style={filter === 'assigned' ? { background: '#2c3e50', borderColor: '#2c3e50' } : {}}
          >
            Assigned ({reports.filter(r => r.status === 'assigned').length})
          </button>
          <button
            className={`button ${filter === 'resolved' ? 'button-primary' : 'button-secondary'}`}
            onClick={() => setFilter('resolved')}
            style={filter === 'resolved' ? { background: '#2c3e50', borderColor: '#2c3e50' } : {}}
          >
            Resolved ({reports.filter(r => r.status === 'resolved').length})
          </button>
        </div>

        {filteredReports.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666', padding: '40px' }}>
            No reports found.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {filteredReports.map(report => (
              <div
                key={report._id}
                className="card"
                style={{ 
                  borderLeft: `4px solid ${getStatusColor(report.status)}`,
                  marginBottom: '0'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <span style={{ 
                      background: getStatusColor(report.status),
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '500',
                      textTransform: 'uppercase'
                    }}>
                      {report.status}
                    </span>
                    <span style={{ marginLeft: '12px', color: '#666', fontSize: '14px' }}>
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span style={{ 
                    background: '#2c3e50',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {report.type.replace('_', ' ')}
                  </span>
                </div>

                <p style={{ marginBottom: '12px', lineHeight: '1.6' }}>
                  {report.description}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <span style={{ color: '#666', fontSize: '14px' }}>
                    📍 {report.location}
                  </span>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {report.status === 'pending' && (
                      <button
                        className="button button-primary"
                        onClick={() => updateReportStatus(report._id, 'assigned')}
                        style={{ padding: '8px 16px', fontSize: '14px', background: '#2c3e50', borderColor: '#2c3e50' }}
                      >
                        Assign to Me
                      </button>
                    )}
                    {report.status === 'assigned' && (
                      <>
                        <Link
                          to={`/chat/report-${report._id}`}
                          className="button button-primary"
                          style={{ padding: '8px 16px', fontSize: '14px', textDecoration: 'none', background: '#2c3e50', borderColor: '#2c3e50' }}
                        >
                          Open Chat
                        </Link>
                        <button
                          className="button button-secondary"
                          onClick={() => updateReportStatus(report._id, 'resolved')}
                          style={{ padding: '8px 16px', fontSize: '14px' }}
                        >
                          Mark Resolved
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </div>
  )
}

export default CoachDashboard