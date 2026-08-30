import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import HelplineList from '../components/HelplineList'

function Home() {
  const [country, setCountry] = useState('')

  useEffect(() => {
    setCountry('CM')
  }, [])

  return (
    <div>
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">Voice of a Woman Stop Killing Women</Link>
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
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1200&h=300&fit=crop" 
            alt="Supportive community" 
            className="hero-image"
          />
          <h1 style={{ color: '#2c3e50', marginBottom: '16px', fontSize: '32px' }}>
            Voice of a Woman
          </h1>
          <p style={{ fontSize: '18px', marginBottom: '24px', lineHeight: '1.6', color: '#666' }}>
            A safe, anonymous platform for women to report abuse, seek help, and connect with support resources.
            You are not alone.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/report" className="button button-primary">
              Report Anonymously
            </Link>
            <Link to="/conference" className="button button-primary">
              Join Conference
            </Link>
            <Link to="/instant-messaging" className="button button-primary">
              Instant Messaging
            </Link>
            <Link to="/evidence" className="button button-secondary">
              Upload Evidence
            </Link>
            <Link to="/dashboard" className="button button-secondary">
              Coach Dashboard
            </Link>
          </div>
        </div>

        <HelplineList country={country} />

        <div className="card">
          <img 
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=200&fit=crop" 
            alt="Professional support" 
            className="section-image"
          />
          <h2 style={{ color: '#2c3e50', marginBottom: '16px' }}>How It Works</h2>
          <ul style={{ lineHeight: '2', color: '#555' }}>
            <li><strong>Report Anonymously:</strong> Share your experience safely without revealing your identity</li>
            <li><strong>Get Support:</strong> Connect with trained coaches and counselors</li>
            <li><strong>Find Help:</strong> Access local helplines, shelters, and resources</li>
            <li><strong>Community:</strong> Join a supportive community of survivors and advocates</li>
          </ul>
        </div>

        <div className="card">
          <img 
            src="https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&h=200&fit=crop" 
            alt="Global conference room" 
            className="section-image"
          />
          <h2 style={{ color: '#2c3e50', marginBottom: '16px' }}>🌍 Global Conference Room</h2>
          <p style={{ marginBottom: '16px', color: '#666', lineHeight: '1.6' }}>
            Join thousands of women worldwide in secure, real-time video conferences. Share experiences, 
            get support, and connect with survivors and advocates across the globe.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🎥</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>HD Video</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Crystal clear video quality</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🎤</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Clear Audio</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Noise-canceling technology</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔒</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Secure</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>End-to-end encryption</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>👥</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Large Scale</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Supports thousands</p>
            </div>
          </div>
          <Link to="/conference" className="button button-primary" style={{ width: '100%' }}>
            Join Conference Room
          </Link>
        </div>

        <div className="card">
          <img 
            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=200&fit=crop" 
            alt="Instant messaging" 
            className="section-image"
          />
          <h2 style={{ color: '#2c3e50', marginBottom: '16px' }}>📱 Instant Messaging</h2>
          <p style={{ marginBottom: '16px', color: '#666', lineHeight: '1.6' }}>
            Send instant messages via SMS and Email to connect with support persons anywhere in the world.
            Get fast responses when you need help the most.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📱</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>SMS Messaging</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Direct text messages</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📧</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Email Messaging</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Email notifications</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚡</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Instant Delivery</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Real-time messaging</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🌍</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4' }}>Global Reach</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Connect worldwide</p>
            </div>
          </div>
          <Link to="/instant-messaging" className="button button-primary" style={{ width: '100%' }}>
            Send Instant Message
          </Link>
        </div>

        <div className="card">
          <img 
            src="https://images.unsplash.com/photo-1555664424-778a69032054?w=800&h=200&fit=crop" 
            alt="Evidence documentation" 
            className="section-image"
          />
          <h2 style={{ color: '#2c3e50', marginBottom: '16px' }}>📁 Evidence Documentation</h2>
          <p style={{ marginBottom: '16px', color: '#666', lineHeight: '1.6' }}>
            Safely upload photos or videos as evidence of violence or abuse. Your files are securely 
            stored and can only be accessed by authorized support staff to help build your case.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📷</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Photos</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>JPEG, PNG, GIF supported</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🎥</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Videos</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>MP4, MOV, AVI, WebM</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔒</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4' }}>Encrypted</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Secure file storage</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>✅</div>
              <h4 style={{ color: '#2c3e50', marginBottom: '4px' }}>Verified</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Staff verification system</p>
            </div>
          </div>
          <Link to="/evidence" className="button button-primary" style={{ width: '100%' }}>
            Upload Evidence
          </Link>
        </div>

        <div className="card">
          <img 
            src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&h=200&fit=crop" 
            alt="Global support network" 
            className="section-image"
          />
          <h2 style={{ color: '#2c3e50', marginBottom: '16px' }}>Emergency Numbers</h2>
          <div style={{ display: 'grid', gap: '12px', color: '#555' }}>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>
              <strong>Cameroon:</strong> 116 (National child and women protection helpline)
            </p>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>
              <strong>USA:</strong> 1-800-799-7233 (National Domestic Violence Hotline)
            </p>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>
              <strong>UK:</strong> 0808 2000 247 (Refuge Helpline)
            </p>
            <p style={{ fontSize: '16px' }}>
              <strong>India:</strong> 181 (Women Helpline Number)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home