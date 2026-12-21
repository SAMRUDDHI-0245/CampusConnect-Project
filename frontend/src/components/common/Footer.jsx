import { Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer-wrapper">
      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand & Identity */}
          <div className="footer-brand-col">
            <div className="footer-brand">
              <div className="brand-icon-wrapper">
                <Layers className="brand-icon" size={18} />
              </div>
              <span className="brand-name">Campus<span className="brand-accent">Connect</span></span>
            </div>
            <p className="footer-desc">
              A student-first collaboration network bridging academic projects, team discovery, and campus opportunities.
            </p>
            <div className="footer-badge-wrapper">
              <span className="badge badge-indigo">Built for Campus Innovators</span>
            </div>
          </div>

          {/* Column 2: Platform Links */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links-list">
              <li><Link to="/opportunities">Explore Opportunities</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><Link to="/login">Sign In</Link></li>
            </ul>
          </div>

          {/* Column 3: Collaboration Pillars */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Initiatives</h4>
            <ul className="footer-links-list">
              <li><span>Project Collaborations</span></li>
              <li><span>Hackathon Squads</span></li>
              <li><span>Skill Matching</span></li>
            </ul>
          </div>

          {/* Column 4: Institution Trust */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Ecosystem</h4>
            <ul className="footer-links-list">
              <li><span>Role-Aware Access</span></li>
              <li><span>Verified Profiles</span></li>
              <li><span>Direct Application Flow</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <p className="footer-copyright">
            © {new Date().getFullYear()} CampusConnect. All rights reserved.
          </p>
          <div className="footer-status-indicator">
            <span className="status-dot"></span>
            <span className="status-text">Production Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
