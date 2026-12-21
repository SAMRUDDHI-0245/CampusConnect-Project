import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Calendar, 
  Clock, 
  ArrowRight, 
  Layers, 
  AlertCircle, 
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { fetchMyApplications } from '../services/applicationApi';
import { useAuth } from '../hooks/useAuth';
import { getTypeBadge, getApplicationStatusBadge, formatDate } from '../utils/opportunityUtils';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { token } = useAuth();

  const loadApplications = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);

    const result = await fetchMyApplications(token);
    if (result.success && Array.isArray(result.data)) {
      setApplications(result.data);
    } else {
      setError(result.message || 'Unable to load your applications.');
    }

    setLoading(false);
  };

  useEffect(() => {
    loadApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="page-wrapper container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="header-pill-badge">
            <Sparkles size={13} />
            <span>Applications Tracker</span>
          </div>
          <h1 className="page-title">My Applications</h1>
          <p className="page-subtitle">
            Track real-time status and reviews on your project and team submissions.
          </p>
        </div>

        <div>
          <Link to="/opportunities" className="btn btn-secondary">
            <Layers size={18} />
            <span>Explore More Opportunities</span>
          </Link>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="applications-content-container">
        {loading ? (
          <div className="feed-loading-state">
            <div className="auth-spinner"></div>
            <p className="loading-text">Loading your applications...</p>
          </div>
        ) : error ? (
          <div className="placeholder-state card">
            <div className="placeholder-icon-circle alert-circle-error">
              <AlertCircle size={32} />
            </div>
            <h3 className="placeholder-title">Unable to load applications</h3>
            <p className="placeholder-desc">{error}</p>
            <div className="placeholder-actions">
              <button onClick={loadApplications} className="btn btn-secondary">
                <RefreshCw size={16} />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        ) : applications.length === 0 ? (
          /* Empty Applications State */
          <div className="placeholder-state card">
            <div className="placeholder-icon-circle">
              <FileText size={32} />
            </div>
            <h3 className="placeholder-title">You haven't applied to any opportunities yet</h3>
            <p className="placeholder-desc">
              Discover active projects and squads on the campus feed and submit your interest with one click.
            </p>
            <div className="placeholder-actions">
              <Link to="/opportunities" className="btn btn-accent">
                <Layers size={16} />
                <span>Explore Opportunities</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="applications-list">
            <div className="feed-meta-bar">
              <span className="feed-count-text">
                You have applied to <strong>{applications.length}</strong> {applications.length === 1 ? 'opportunity' : 'opportunities'}
              </span>
            </div>

            <div className="applications-table-wrapper card">
              <div className="applications-cards-grid">
                {applications.map((app) => {
                  const typeBadge = getTypeBadge(app.type);
                  const statusBadge = getApplicationStatusBadge(app.status);
                  const formattedAppliedDate = formatDate(app.created_at);
                  const formattedDeadline = formatDate(app.deadline);
                  const StatusIcon = statusBadge.icon;
                  const TypeIcon = typeBadge.icon;

                  return (
                    <div key={app.id} className="application-item-row">
                      <div className="app-main-info">
                        <div className="app-badges-group">
                          <span className={`badge ${typeBadge.className}`}>
                            <TypeIcon size={12} />
                            {typeBadge.label}
                          </span>
                          <span className={`badge ${statusBadge.className}`}>
                            <StatusIcon size={12} />
                            {statusBadge.label}
                          </span>
                        </div>

                        <h3 className="app-opp-title">
                          <Link to={`/opportunities/${app.opportunity_id}`} className="opportunity-title-link">
                            {app.title}
                          </Link>
                        </h3>

                        {app.description && (
                          <p className="app-opp-desc-snippet">
                            {app.description}
                          </p>
                        )}
                      </div>

                      <div className="app-meta-and-actions">
                        <div className="app-dates-info">
                          <div className="app-date-row">
                            <Clock size={14} className="text-muted" />
                            <span>Applied: <strong>{formattedAppliedDate || 'Recently'}</strong></span>
                          </div>
                          {formattedDeadline && (
                            <div className="app-date-row">
                              <Calendar size={14} className="text-muted" />
                              <span>Deadline: {formattedDeadline}</span>
                            </div>
                          )}
                        </div>

                        <Link to={`/opportunities/${app.opportunity_id}`} className="btn btn-secondary btn-sm">
                          <span>View Opportunity</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
