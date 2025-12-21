import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiZap, FiPackage, FiBarChart2, FiUsers, FiArrowRight, FiChevronRight } from "react-icons/fi";
import "../../scss/landing.scss"
const LandingPage = () => {
  const [stats, setStats] = useState([
    { value: 1247, label: "Active Items", icon: <FiPackage /> },
    { value: 5, label: "Active Users", icon: <FiUsers /> },
    { value: 94, label: "Stock Accuracy", icon: <FiBarChart2 /> }
  ]);
  
  const [currentStat, setCurrentStat] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStat((prev) => (prev + 1) % stats.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="landing-page">
      {/* Floating Background Elements */}
      <div className="floating-elements">
        <div className="circle-1"></div>
        <div className="circle-2"></div>
        <div className="circle-3"></div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div className="logo">
            <div className="logo-icon">
              <FiZap />
            </div>
            <div className="logo-text">
              <span className="logo-name">ENERGIES</span>
              <span className="logo-sub">Inventory</span>
            </div>
          </div>
          <Link to="/login" className="sign-in-btn">
            Sign In <FiChevronRight />
          </Link>
        </header>

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-dot"></span>
              REAL-TIME INVENTORY MANAGEMENT
            </div>
            
            <h1 className="hero-title">
              Power Your
              <span className="hero-title-gradient"> Inventory</span>
              <br />
              With Intelligence
            </h1>
            
            <p className="hero-description">
              Modern inventory management for Sri Lanka's energy sector. 
              Track, analyze, and optimize your resources seamlessly.
            </p>

            {/* Animated Stats */}
            <div className="animated-stats">
              {stats.map((stat, index) => (
                <div 
                  key={index}
                  className={`stat-item ${currentStat === index ? 'active' : ''}`}
                  onClick={() => setCurrentStat(index)}
                >
                  <div className="stat-icon">
                    {stat.icon}
                  </div>
                  <div className="stat-content">
                    <div className="stat-value">
                      {stat.value}
                      {stat.label.includes("Accuracy") && "%"}
                      {stat.label.includes("Items") && "+"}
                    </div>
                    <div className="stat-label">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="cta-container">
              <Link to="/login" className="cta-primary">
                <FiZap />
                <span>Enter Dashboard</span>
                <FiArrowRight />
              </Link>
              <div className="cta-note">
                <span className="note-dot"></span>
                No signup required for demo
              </div>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="dashboard-preview">
            <div className="dashboard-window">
              <div className="window-header">
                <div className="window-dots">
                  <span className="dot red"></span>
                  <span className="dot yellow"></span>
                  <span className="dot green"></span>
                </div>
                <div className="window-title">Dashboard Preview</div>
              </div>
              <div className="window-content">
                <div className="preview-grid">
                  <div className="preview-item large">
                    <div className="preview-value">12 Power Plants</div>
                    <div className="preview-label">Total Inventory Value</div>
                  </div>
                  <div className="preview-item">
                    <div className="preview-icon">
                      <FiPackage />
                    </div>
                    <div className="preview-text">1.2K Items</div>
                  </div>
                  <div className="preview-item">
                    <div className="preview-icon">
                      <FiUsers />
                    </div>
                    <div className="preview-text">5 Users</div>
                  </div>
                  <div className="preview-line-chart">
                    <div className="chart-line" style={{ height: '80%' }}></div>
                    <div className="chart-line" style={{ height: '60%' }}></div>
                    <div className="chart-line" style={{ height: '90%' }}></div>
                    <div className="chart-line" style={{ height: '70%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="features-grid">
  <div className="feature-card">
    <div className="feature-number">01</div>
    <h3 className="feature-title">Insert Data</h3>
    <p className="feature-description">
      Quickly add and update records across all systems with ease.
    </p>
  </div>
  
  <div className="feature-card">
    <div className="feature-number">02</div>
    <h3 className="feature-title">Observe Data</h3>
    <p className="feature-description">
      Monitor trends and patterns in real-time for smarter decisions.
    </p>
  </div>
  
  <div className="feature-card">
    <div className="feature-number">03</div>
    <h3 className="feature-title">Analyze</h3>
    <p className="feature-description">
      Gain actionable insights with secure and comprehensive analytics.
    </p>
  </div>
</section>


        {/* Final CTA */}
        <section className="final-cta">
          <h2 className="cta-title">
            Start Managing Smarter
            <span className="cta-title-gradient"> Today</span>
          </h2>
          <p className="cta-subtitle">
            Join energy companies across Sri Lanka
          </p>
          <Link to="/login" className="cta-button">
            <FiZap />
            <span>Get Instant Access</span>
            <FiArrowRight />
          </Link>
        </section>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-content">
            <div className="footer-logo">
              <FiZap />
              <span>ENERGIES</span>
            </div>
            <div className="footer-links">
              <Link to="/privacy">Privacy</Link>
              <span>·</span>
              <Link to="/terms">Terms</Link>
              <span>·</span>
              <Link to="/contact">Contact</Link>
            </div>
            <div className="footer-copyright">
              © {new Date().getFullYear()} Sri Lanka Energies
            </div>
          </div>
        </footer>
      </div>

      
    </div>
  );
};

export default LandingPage;