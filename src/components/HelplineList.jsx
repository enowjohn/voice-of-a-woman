import { useState, useEffect } from 'react'
import axios from 'axios'
import { API_URL } from '../utils/api'

function HelplineList({ country }) {
  const [helplines, setHelplines] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHelplines()
  }, [country])

  const fetchHelplines = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/helplines`)
      setHelplines(response.data)
    } catch (error) {
      console.error('Error fetching helplines:', error)
      // Use default helplines if API fails
      setHelplines(getDefaultHelplines())
    } finally {
      setLoading(false)
    }
  }

  const getDefaultHelplines = () => {
    return [
      {
        country: 'Cameroon',
        countryCode: 'CM',
        phoneNumber: '116',
        serviceName: 'National Child and Women Protection',
        description: '24/7 helpline for women and children in distress',
        available24h: true
      },
      {
        country: 'United States',
        countryCode: 'US',
        phoneNumber: '1-800-799-7233',
        serviceName: 'National Domestic Violence Hotline',
        description: 'Confidential support for domestic violence survivors',
        available24h: true
      },
      {
        country: 'United Kingdom',
        countryCode: 'UK',
        phoneNumber: '0808 2000 247',
        serviceName: 'Refuge Helpline',
        description: 'Support for women experiencing domestic abuse',
        available24h: true
      },
      {
        country: 'India',
        countryCode: 'IN',
        phoneNumber: '181',
        serviceName: 'Women Helpline Number',
        description: 'Government helpline for women in distress',
        available24h: true
      },
      {
        country: 'South Africa',
        countryCode: 'ZA',
        phoneNumber: '0800 428 428',
        serviceName: 'Gender-Based Violence Command Centre',
        description: '24/7 support for gender-based violence victims',
        available24h: true
      }
    ]
  }

  const handleCall = (phoneNumber) => {
    window.location.href = `tel:${phoneNumber}`
  }

  if (loading) {
    return <div className="loading">Loading helplines...</div>
  }

  return (
    <div className="card">
      <img 
        src="https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=800&h=200&fit=crop" 
        alt="Emergency support" 
        className="section-image"
      />
      <h2 style={{ color: '#2c3e50', marginBottom: '16px' }}>
        📞 Emergency Helplines
      </h2>
      <p style={{ marginBottom: '20px', color: '#666' }}>
        Tap any number to call immediately. These services are confidential and available 24/7.
      </p>

      <div style={{ display: 'grid', gap: '12px' }}>
        {helplines.map((helpline, index) => (
          <div
            key={index}
            style={{
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#f9f9f9'
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                {helpline.country}
              </div>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                {helpline.serviceName}
              </div>
              <div style={{ fontSize: '12px', color: '#999' }}>
                {helpline.description}
              </div>
            </div>

            <button
              onClick={() => handleCall(helpline.phoneNumber)}
              className="button button-primary"
              style={{
                padding: '12px 20px',
                whiteSpace: 'nowrap',
                marginLeft: '16px',
                background: '#2c3e50',
                borderColor: '#2c3e50'
              }}
            >
              📱 {helpline.phoneNumber}
            </button>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '16px', padding: '12px', background: '#fff3cd', borderRadius: '8px', fontSize: '14px', color: '#856404' }}>
        <strong>⚠️ Important:</strong> If you are in immediate danger, please call your local emergency services (911, 112, etc.) first.
      </div>
    </div>
  )
}

export default HelplineList