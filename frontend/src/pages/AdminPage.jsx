import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  User, 
  Mail, 
  Key, 
  Clock, 
  Layers, 
  FolderGit2, 
  Settings, 
  AlertCircle, 
  RefreshCw, 
  CheckCircle2, 
  Lock, 
  ArrowRight 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchAdminDashboard } from '../services/adminApi';
import { getUserInitials } from '../utils/opportunityUtils';

export default function AdminPage() {
  const { user, token } = useAuth();

  const [adminData, setAdminData] = useState(null);
  const [backendMessage, setBackendMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAdminDashboard = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);

    const result = await fetchAdminDashboard(token);
    if (result.success && result.user) {
      setAdminData(result.user);
      setBackendMessage(result.message || 'Welcome to the Admin Dashboard');
    } else {
      setError(result.message || 'Failed to authenticate administrative access.');
    }

    setLoading(false);
  };

  useEffect(() => {
    loadAdminDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const initials = getUserInitials(adminData?.name || user?.name || 'Admin');

  // Format token issue and expiry times if present in JWT payload
  const formatJwtTime = (timestampSeconds) => {
    if (!timestampSeconds) return 'Not available';
    try {
      const date = new Date(timestampSeconds * 1000);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return 'Invalid timestamp';
    }
  };

  return (
    <div className="page-wrapper container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="header-pill-badge admin-badge-gold">
            <ShieldCheck size={13} />
            <span>Administrator Console</span>
          </div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Role-based administration center and platform security verified by the server.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="feed-loading-state">
          <div className="auth-spinner"></div>
          <p className="loading-text">Verifying administrative credentials with server...</p>
        </div>
      ) : error ? (
        <div className="placeholder-state card">
          <div className="placeholder-icon-circle alert-circle-error">
            <AlertCircle size={32} />
          </div>
          <h3 className="placeholder-title">Administrative Access Error</h3>
          <p className="placeholder-desc">{error}</p>
          <div className="placeholder-actions">
            <button onClick={loadAdminDashboard} className="btn btn-secondary">
              <RefreshCw size={16} />
              <span>Retry Verification</span>
            </button>
            <Link to="/dashboard" className="btn btn-primary">
              Return to Student Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <div className="admin-dashboard-layout">
          {/* Welcome Banner from Real Backend Response */}
          <div className="admin-welcome-banner card">
            <div className="admin-banner-left">
              <div className="admin-shield-large">
                <ShieldCheck size={36} />
              </div>
              <div>
                <span className="admin-status-tag">
                  <CheckCircle2 size={13} />
                  Server Verified Role: {adminData?.role || 'ADMIN'}
                </span>
                <h2 className="admin-banner-title">{backendMessage}</h2>
                <p className="admin-banner-subtext">
                  Authenticated session active for <strong>{adminData?.name || user?.name}</strong> with role-level privileges.
                </p>
              </div>
            </div>

            <div className="admin-banner-right">
              <div className="admin-access-pill">
                <Lock size={14} className="text-accent" />
                <span>Backend Route: <code className="admin-code-snippet">/api/admin/dashboard</code></span>
              </div>
            </div>
          </div>

          {/* Grid: Admin Identity & Session Verification */}
          <div className="dashboard-grid" style={{ marginTop: '2rem' }}>
            {/* Identity Card */}
            <div className="card dashboard-info-card">
              <div className="card-header-with-badge">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="user-avatar-initials-sm" style={{ background: '#D97706', color: '#ffffff' }}>
                    <span>{initials}</span>
                  </div>
                  <h3 className="card-section-title">Admin Identity Details</h3>
                </div>
                <span className="badge badge-warning">
                  <ShieldCheck size={12} />
                  ADMIN
                </span>
              </div>

              <div className="user-profile-details">
                <div className="detail-item">
                  <Key size={16} className="detail-icon" />
                  <div>
                    <span className="detail-label">User ID</span>
                    <p className="detail-value">#{adminData?.id || user?.id}</p>
                  </div>
                </div>

                <div className="detail-item">
                  <User size={16} className="detail-icon" />
                  <div>
                    <span className="detail-label">Full Name</span>
                    <p className="detail-value">{adminData?.name || user?.name || 'Administrator'}</p>
                  </div>
                </div>

                <div className="detail-item">
                  <Mail size={16} className="detail-icon" />
                  <div>
                    <span className="detail-label">Email Address</span>
                    <p className="detail-value">{adminData?.email || user?.email}</p>
                  </div>
                </div>

                <div className="detail-item">
                  <ShieldCheck size={16} className="detail-icon" />
                  <div>
                    <span className="detail-label">Assigned Role</span>
                    <p className="detail-value">{adminData?.role || 'ADMIN'}</p>
                  </div>
                </div>
              </div>

              <div className="card-footer-action">
                <Link to="/profile" className="link-action">
                  <span>Manage account profile</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Session Verification Card */}
            <div className="card dashboard-info-card">
              <div className="card-header-with-badge">
                <div>
                  <h3 className="card-section-title">JWT Security Verification</h3>
                  <p className="card-section-subtitle">Token claims authenticated by backend middleware</p>
                </div>
                <span className="badge badge-success">
                  <CheckCircle2 size={12} />
                  VALID
                </span>
              </div>

              <div className="user-profile-details">
                <div className="detail-item">
                  <Lock size={16} className="detail-icon" />
                  <div>
                    <span className="detail-label">Authorization Guard</span>
                    <p className="detail-value">
                      <code>authorizeRole("ADMIN")</code>
                    </p>
                  </div>
                </div>

                <div className="detail-item">
                  <Clock size={16} className="detail-icon" />
                  <div>
                    <span className="detail-label">Token Issued At (iat)</span>
                    <p className="detail-value">{formatJwtTime(adminData?.iat)}</p>
                  </div>
                </div>

                <div className="detail-item">
                  <Clock size={16} className="detail-icon" />
                  <div>
                    <span className="detail-label">Token Expires At (exp)</span>
                    <p className="detail-value">{formatJwtTime(adminData?.exp)}</p>
                  </div>
                </div>

                <div className="detail-item">
                  <CheckCircle2 size={16} className="detail-icon" style={{ color: '#10B981' }} />
                  <div>
                    <span className="detail-label">Database Origin</span>
                    <p className="detail-value">PostgreSQL <code>users</code> table (Role Verified)</p>
                  </div>
                </div>
              </div>

              <div className="card-footer-action">
                <button 
                  onClick={loadAdminDashboard} 
                  className="link-action"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <RefreshCw size={14} />
                  <span>Refresh authorization check</span>
                </button>
              </div>
            </div>
          </div>

          {/* Administrative Quick Actions */}
          <div className="dashboard-section-row" style={{ marginTop: '2rem' }}>
            <div className="card dashboard-info-card">
              <div className="card-header-with-badge">
                <div>
                  <h3 className="card-section-title">Administrative Actions</h3>
                  <p className="card-section-subtitle">Direct access to core platform sections</p>
                </div>
              </div>

              <div className="dashboard-actions-grid" style={{ marginTop: '0.5rem' }}>
                <Link to="/opportunities" className="card action-hub-card card-hover">
                  <div className="action-hub-icon action-hub-indigo">
                    <Layers size={24} />
                  </div>
                  <div className="action-hub-content">
                    <h3 className="action-hub-title">Opportunities Feed</h3>
                    <p className="action-hub-desc">
                      View all published projects, teams, and student postings.
                    </p>
                  </div>
                  <div className="action-hub-arrow">
                    <ArrowRight size={18} />
                  </div>
                </Link>

                <Link to="/my-opportunities" className="card action-hub-card card-hover">
                  <div className="action-hub-icon action-hub-amber">
                    <FolderGit2 size={24} />
                  </div>
                  <div className="action-hub-content">
                    <h3 className="action-hub-title">Platform Postings</h3>
                    <p className="action-hub-desc">
                      Manage created postings and review applicant records.
                    </p>
                  </div>
                  <div className="action-hub-arrow">
                    <ArrowRight size={18} />
                  </div>
                </Link>

                <Link to="/profile" className="card action-hub-card card-hover">
                  <div className="action-hub-icon action-hub-slate">
                    <Settings size={24} />
                  </div>
                  <div className="action-hub-content">
                    <h3 className="action-hub-title">Admin Profile</h3>
                    <p className="action-hub-desc">
                      View and update administrator credentials and settings.
                    </p>
                  </div>
                  <div className="action-hub-arrow">
                    <ArrowRight size={18} />
                  </div>
                </Link>

                <Link to="/dashboard" className="card action-hub-card card-hover">
                  <div className="action-hub-icon action-hub-emerald">
                    <User size={24} />
                  </div>
                  <div className="action-hub-content">
                    <h3 className="action-hub-title">Student Dashboard</h3>
                    <p className="action-hub-desc">
                      Preview standard student workspace and application tools.
                    </p>
                  </div>
                  <div className="action-hub-arrow">
                    <ArrowRight size={18} />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
