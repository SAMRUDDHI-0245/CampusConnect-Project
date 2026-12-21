import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  BookOpen, 
  Calendar, 
  Layers, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Plus, 
  Users, 
  Edit3,
  FileText,
  FolderGit2,
  Settings
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchOpportunities } from '../services/opportunityApi';
import { fetchMyApplications } from '../services/applicationApi';
import { getTypeBadge, getApplicationStatusBadge, formatDate, getUserInitials } from '../utils/opportunityUtils';

export default function DashboardPage() {
  const { user, token, isAdmin } = useAuth();

  const [myCreatedOpportunities, setMyCreatedOpportunities] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      if (!token || !user) return;
      setLoading(true);

      // Fetch all opportunities and filter user's own created posts
      const oppResult = await fetchOpportunities();
      if (oppResult.success && Array.isArray(oppResult.data)) {
        const owned = oppResult.data.filter((item) => String(item.created_by) === String(user.id));
        setMyCreatedOpportunities(owned);
      }

      // Fetch user's submitted applications
      const appResult = await fetchMyApplications(token);
      if (appResult.success && Array.isArray(appResult.data)) {
        setRecentApplications(appResult.data);
      }

      setLoading(false);
    }

    loadDashboardData();
  }, [token, user]);

  const initials = getUserInitials(user?.name);

  return (
    <div className="page-wrapper container">
      {/* Dashboard Welcome Header */}
      <div className="dashboard-welcome-card card">
        <div className="welcome-content">
          <div className="welcome-pill">
            <Sparkles size={14} className="pill-icon" />
            <span>Student Dashboard</span>
          </div>
          <h1 className="welcome-title">
            Welcome, <span className="text-accent">{user?.name || 'Student'}</span>!
          </h1>
          <p className="welcome-subtext">
            Your centralized campus hub for finding team collaborations, tracking submissions, and managing project calls.
          </p>
        </div>

        <div className="welcome-actions">
          <Link to="/opportunities/create" className="btn btn-accent">
            <Plus size={18} />
            <span>Post Opportunity</span>
          </Link>
          <Link to="/opportunities" className="btn btn-secondary">
            <Layers size={18} />
            <span>Explore Feed</span>
          </Link>
        </div>
      </div>

      {/* 4 Primary Navigation / Action Cards */}
      <div className="dashboard-actions-grid">
        {/* Card 1: Explore Opportunities */}
        <Link to="/opportunities" className="card action-hub-card card-hover">
          <div className="action-hub-icon action-hub-indigo">
            <Layers size={24} />
          </div>
          <div className="action-hub-content">
            <h3 className="action-hub-title">Explore Opportunities</h3>
            <p className="action-hub-desc">
              Browse campus-wide project calls, hackathon squads, and events.
            </p>
          </div>
          <div className="action-hub-arrow">
            <ArrowRight size={18} />
          </div>
        </Link>

        {/* Card 2: My Applications */}
        <Link to="/applications" className="card action-hub-card card-hover">
          <div className="action-hub-icon action-hub-emerald">
            <FileText size={24} />
          </div>
          <div className="action-hub-content">
            <h3 className="action-hub-title">My Applications</h3>
            <p className="action-hub-desc">
              Track real-time reviews, approvals, and decisions on your applications.
            </p>
          </div>
          <div className="action-hub-arrow">
            <ArrowRight size={18} />
          </div>
        </Link>

        {/* Card 3: My Opportunities */}
        <Link to="/my-opportunities" className="card action-hub-card card-hover">
          <div className="action-hub-icon action-hub-amber">
            <FolderGit2 size={24} />
          </div>
          <div className="action-hub-content">
            <h3 className="action-hub-title">My Opportunities</h3>
            <p className="action-hub-desc">
              Manage your created postings and review applicants.
            </p>
          </div>
          <div className="action-hub-arrow">
            <ArrowRight size={18} />
          </div>
        </Link>

        {/* Card 4: My Profile */}
        <Link to="/profile" className="card action-hub-card card-hover">
          <div className="action-hub-icon action-hub-slate">
            <Settings size={24} />
          </div>
          <div className="action-hub-content">
            <h3 className="action-hub-title">My Profile</h3>
            <p className="action-hub-desc">
              Update academic department, year, bio, and student credentials.
            </p>
          </div>
          <div className="action-hub-arrow">
            <ArrowRight size={18} />
          </div>
        </Link>
      </div>

      {/* Grid: User Profile Summary & Recent Applications */}
      <div className="dashboard-grid" style={{ marginTop: '2rem' }}>
        {/* Profile Card */}
        <div className="card dashboard-info-card">
          <div className="card-header-with-badge">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="user-avatar-initials-sm">
                <span>{initials}</span>
              </div>
              <h3 className="card-section-title">Verified Profile</h3>
            </div>
            <span className={`badge ${isAdmin ? 'badge-warning' : 'badge-indigo'}`}>
              {isAdmin ? (
                <>
                  <ShieldCheck size={12} />
                  ADMIN
                </>
              ) : (
                'STUDENT'
              )}
            </span>
          </div>

          <div className="user-profile-details">
            <div className="detail-item">
              <User size={16} className="detail-icon" />
              <div>
                <span className="detail-label">Full Name</span>
                <p className="detail-value">{user?.name || 'Not provided'}</p>
              </div>
            </div>

            <div className="detail-item">
              <Mail size={16} className="detail-icon" />
              <div>
                <span className="detail-label">College Email</span>
                <p className="detail-value">{user?.email || 'Not provided'}</p>
              </div>
            </div>

            <div className="detail-item">
              <BookOpen size={16} className="detail-icon" />
              <div>
                <span className="detail-label">Department / Branch</span>
                <p className="detail-value">{user?.branch || 'Not specified'}</p>
              </div>
            </div>

            <div className="detail-item">
              <Calendar size={16} className="detail-icon" />
              <div>
                <span className="detail-label">Academic Year</span>
                <p className="detail-value">
                  {user?.year ? `Year ${user.year}` : 'Not specified'}
                </p>
              </div>
            </div>
          </div>

          <div className="card-footer-action">
            <Link to="/profile" className="link-action">
              <span>Edit profile details</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* My Applications Quick Summary */}
        <div className="card dashboard-info-card">
          <div className="card-header-with-badge">
            <div>
              <h3 className="card-section-title">My Applications</h3>
              <p className="card-section-subtitle">Real-time status on submissions</p>
            </div>
            <Link to="/applications" className="link-action-header">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="auth-loading-state" style={{ padding: '2rem' }}>
              <div className="auth-spinner"></div>
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="dashboard-empty-box">
              <p className="empty-box-text">You haven't applied to any opportunities yet.</p>
              <Link to="/opportunities" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }}>
                Browse Opportunities
              </Link>
            </div>
          ) : (
            <div className="dashboard-mini-list">
              {recentApplications.slice(0, 3).map((app) => {
                const statusBadge = getApplicationStatusBadge(app.status);
                const StatusIcon = statusBadge.icon;
                return (
                  <div key={app.id} className="dashboard-mini-item">
                    <div className="mini-item-info">
                      <h4 className="mini-item-title">
                        <Link to={`/opportunities/${app.opportunity_id}`}>
                          {app.title}
                        </Link>
                      </h4>
                      <span className="mini-item-date">{formatDate(app.created_at)}</span>
                    </div>
                    <span className={`badge ${statusBadge.className}`}>
                      <StatusIcon size={11} />
                      {statusBadge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Second Row: My Posted Opportunities */}
      <div className="dashboard-section-row" style={{ marginTop: '2rem' }}>
        <div className="card dashboard-info-card">
          <div className="card-header-with-badge">
            <div>
              <h3 className="card-section-title">My Posted Opportunities</h3>
              <p className="card-section-subtitle">Manage project calls and review applicants</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to="/my-opportunities" className="link-action-header">
                <span>View All</span>
                <ArrowRight size={14} />
              </Link>
              <Link to="/opportunities/create" className="btn btn-accent btn-sm">
                <Plus size={15} />
                <span>New Opportunity</span>
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="auth-loading-state" style={{ padding: '2rem' }}>
              <div className="auth-spinner"></div>
            </div>
          ) : myCreatedOpportunities.length === 0 ? (
            <div className="dashboard-empty-box">
              <p className="empty-box-text">You haven't created any opportunities yet.</p>
              <Link to="/opportunities/create" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }}>
                Post Your First Opportunity
              </Link>
            </div>
          ) : (
            <div className="dashboard-posts-grid">
              {myCreatedOpportunities.map((opp) => {
                const typeBadge = getTypeBadge(opp.type);
                const TypeIcon = typeBadge.icon;
                return (
                  <div key={opp.id} className="dashboard-post-item card">
                    <div className="post-item-header">
                      <span className={`badge ${typeBadge.className}`}>
                        <TypeIcon size={12} />
                        {typeBadge.label}
                      </span>
                      <span className="post-date-text">{formatDate(opp.created_at)}</span>
                    </div>

                    <h4 className="post-title">
                      <Link to={`/opportunities/${opp.id}`}>
                        {opp.title}
                      </Link>
                    </h4>

                    <p className="post-desc-snippet">{opp.description}</p>

                    <div className="post-item-actions">
                      <Link 
                        to={`/opportunities/${opp.id}/applicants`}
                        className="btn btn-accent btn-sm"
                      >
                        <Users size={14} />
                        <span>View Applicants</span>
                      </Link>
                      <Link 
                        to={`/opportunities/${opp.id}/edit`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
