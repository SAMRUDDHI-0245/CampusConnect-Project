import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Sparkles, 
  Users, 
  Layers, 
  CheckCircle2, 
  Code2, 
  Briefcase, 
  GraduationCap 
} from 'lucide-react';
import NetworkVisual from '../components/visual/NetworkVisual';

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            {/* Left Content */}
            <div className="hero-content">
              <div className="hero-pill-badge">
                <Sparkles size={14} className="pill-icon" />
                <span>The Student Collaboration Platform</span>
              </div>

              <h1 className="hero-headline">
                Find Your People.<br />
                Build Something.<br />
                <span className="text-accent">Grow Together.</span>
              </h1>

              <p className="hero-subtext">
                CampusConnect bridges the gap between campus talent and real-world initiatives. 
                Discover technical collaborators, form hackathon squads, share project opportunities, 
                and build your portfolio alongside your peers.
              </p>

              <div className="hero-cta-group">
                <Link to="/register" className="btn btn-accent btn-lg">
                  <span>Get Started</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/opportunities" className="btn btn-secondary btn-lg">
                  <Layers size={18} />
                  <span>Explore Opportunities</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="hero-features-strip">
                <div className="feature-item">
                  <CheckCircle2 size={16} className="feature-icon" />
                  <span>Verified College Network</span>
                </div>
                <div className="feature-item">
                  <CheckCircle2 size={16} className="feature-icon" />
                  <span>Zero Spam & Direct Matching</span>
                </div>
                <div className="feature-item">
                  <CheckCircle2 size={16} className="feature-icon" />
                  <span>Role-Based Applications</span>
                </div>
              </div>
            </div>

            {/* Right Visual Element */}
            <div className="hero-visual-wrapper">
              <div className="visual-card">
                <div className="visual-card-header">
                  <div className="visual-indicator-dots">
                    <span className="dot dot-red"></span>
                    <span className="dot dot-yellow"></span>
                    <span className="dot dot-green"></span>
                  </div>
                  <span className="visual-card-title">Campus Activity Stream</span>
                </div>
                <NetworkVisual />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORE PILLARS SECTION */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-header text-center">
            <h2 className="section-title">Built Around How Students Build</h2>
            <p className="section-subtitle">
              A structured, distraction-free environment for finding technical partners and turning ideas into completed projects.
            </p>
          </div>

          <div className="pillars-grid">
            {/* Pillar 1 */}
            <div className="pillar-card card card-hover">
              <div className="pillar-icon-box">
                <Code2 size={24} className="pillar-icon" />
              </div>
              <h3 className="pillar-title">Skill-Based Discovery</h3>
              <p className="pillar-desc">
                Find classmates by specific technical domains—from full-stack development and machine learning to UI design and system architecture.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="pillar-card card card-hover">
              <div className="pillar-icon-box">
                <Briefcase size={24} className="pillar-icon" />
              </div>
              <h3 className="pillar-title">Opportunity Feed</h3>
              <p className="pillar-desc">
                Post and browse verified openings across project builds, competition squads, campus clubs, and technical events with clear deadlines.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="pillar-card card card-hover">
              <div className="pillar-icon-box">
                <Users size={24} className="pillar-icon" />
              </div>
              <h3 className="pillar-title">Direct Applications</h3>
              <p className="pillar-desc">
                Submit applications with a single click. Opportunity creators can review candidate profiles and make transparent accept/reject decisions.
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="pillar-card card card-hover">
              <div className="pillar-icon-box">
                <GraduationCap size={24} className="pillar-icon" />
              </div>
              <h3 className="pillar-title">Academic Profiles</h3>
              <p className="pillar-desc">
                Maintain an up-to-date profile highlighting your branch, academic year, and bio so teammates know exactly what you bring to the table.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS WORKFLOW */}
      <section className="section">
        <div className="container">
          <div className="section-header text-center">
            <h2 className="section-title">A Simple 3-Step Lifecycle</h2>
            <p className="section-subtitle">
              From discovering an initiative to joining the team in minutes.
            </p>
          </div>

          <div className="steps-container">
            <div className="step-item">
              <div className="step-number">01</div>
              <h4 className="step-title">Create Profile</h4>
              <p className="step-desc">
                Register with your college email, select your academic branch and year, and complete your bio.
              </p>
            </div>

            <div className="step-connector"></div>

            <div className="step-item">
              <div className="step-number">02</div>
              <h4 className="step-title">Find or Post</h4>
              <p className="step-desc">
                Explore student opportunities or publish your own project call with specific requirements.
              </p>
            </div>

            <div className="step-connector"></div>

            <div className="step-item">
              <div className="step-number">03</div>
              <h4 className="step-title">Connect & Build</h4>
              <p className="step-desc">
                Review candidate applications, assemble your team, and start building together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CALL TO ACTION SECTION */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2 className="cta-headline">Ready to start collaborating?</h2>
              <p className="cta-subtext">
                Join your campus network and explore active projects, hackathon calls, and technical teams today.
              </p>
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-accent btn-lg">
                  <span>Create Free Account</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/opportunities" className="btn btn-secondary btn-lg">
                  <span>Browse Opportunities</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
