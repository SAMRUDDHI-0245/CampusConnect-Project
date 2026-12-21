import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Edit3, 
  Calendar, 
  FileText, 
  Type, 
  Tag, 
  AlertCircle, 
  ArrowLeft,
  Save,
  ShieldAlert
} from 'lucide-react';
import { fetchOpportunities, updateOpportunity } from '../services/opportunityApi';
import { useAuth } from '../hooks/useAuth';

export default function EditOpportunityPage() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'PROJECT',
    deadline: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [unauthorized, setUnauthorized] = useState(false);

  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadOpportunity() {
      setLoading(true);
      setError(null);

      const result = await fetchOpportunities();
      if (result.success && Array.isArray(result.data)) {
        const found = result.data.find((item) => String(item.id) === String(id));
        if (found) {
          // Verify ownership on the client side for UX
          if (user && String(found.created_by) !== String(user.id)) {
            setUnauthorized(true);
            setLoading(false);
            return;
          }

          // Format deadline to YYYY-MM-DD for date input
          let formattedDeadline = '';
          if (found.deadline) {
            try {
              const d = new Date(found.deadline);
              if (!isNaN(d.getTime())) {
                formattedDeadline = d.toISOString().split('T')[0];
              }
            } catch {
              formattedDeadline = '';
            }
          }

          setFormData({
            title: found.title || '',
            description: found.description || '',
            type: found.type || 'PROJECT',
            deadline: formattedDeadline
          });
        } else {
          setError('Opportunity not found.');
        }
      } else {
        setError(result.message || 'Unable to load opportunity.');
      }

      setLoading(false);
    }

    loadOpportunity();
  }, [id, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim() && !formData.description.trim() && !formData.type) {
      setError('At least one field must be filled.');
      return;
    }

    setSaving(true);

    const result = await updateOpportunity(id, formData, token);

    setSaving(false);

    if (result.success && result.data) {
      navigate(`/opportunities/${id}`, {
        state: {
          successMessage: 'Opportunity updated successfully!'
        }
      });
    } else {
      setError(result.message || 'Failed to update opportunity.');
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper container">
        <div className="auth-loading-state">
          <div className="auth-spinner"></div>
          <p className="loading-text">Loading opportunity for editing...</p>
        </div>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="page-wrapper container">
        <div className="placeholder-state card">
          <div className="placeholder-icon-circle alert-circle-error">
            <ShieldAlert size={32} />
          </div>
          <h2 className="placeholder-title">You're not allowed to perform this action</h2>
          <p className="placeholder-desc">
            You do not own this opportunity and cannot make modifications to it.
          </p>
          <div className="placeholder-actions">
            <Link to={`/opportunities/${id}`} className="btn btn-secondary">
              View Opportunity
            </Link>
            <Link to="/opportunities" className="btn btn-primary">
              Back to Opportunities
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="page-wrapper container">
        <div className="placeholder-state card">
          <div className="placeholder-icon-circle alert-circle-error">
            <AlertCircle size={32} />
          </div>
          <h2 className="placeholder-title">Error</h2>
          <p className="placeholder-desc">{error}</p>
          <div className="placeholder-actions">
            <Link to="/opportunities" className="btn btn-primary">
              Back to Opportunities
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container container-narrow">
      <div className="detail-back-bar">
        <Link to={`/opportunities/${id}`} className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Opportunity</span>
        </Link>
      </div>

      <div className="card form-page-card">
        <div className="form-page-header">
          <div className="auth-icon-circle">
            <Edit3 size={22} />
          </div>
          <h1 className="form-page-title">Edit Opportunity</h1>
          <p className="form-page-subtitle">
            Update project requirements, scope, or deadline.
          </p>
        </div>

        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            <AlertCircle size={18} className="alert-icon" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {/* Title */}
          <div className="form-group">
            <label htmlFor="edit-opp-title" className="form-label">
              Opportunity Title <span className="text-required">*</span>
            </label>
            <div className="input-icon-wrapper">
              <Type size={18} className="input-icon" />
              <input
                id="edit-opp-title"
                name="title"
                type="text"
                className="form-input with-icon"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Type & Deadline Row */}
          <div className="form-grid-row">
            {/* Type */}
            <div className="form-group">
              <label htmlFor="edit-opp-type" className="form-label">
                Opportunity Type <span className="text-required">*</span>
              </label>
              <div className="input-icon-wrapper">
                <Tag size={18} className="input-icon" />
                <select
                  id="edit-opp-type"
                  name="type"
                  className="form-select with-icon"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="PROJECT">Project Collaboration</option>
                  <option value="TEAM">Team / Squad Call</option>
                  <option value="EVENT">Campus Event</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            {/* Deadline */}
            <div className="form-group">
              <label htmlFor="edit-opp-deadline" className="form-label">
                Application Deadline <span className="text-optional">(Optional)</span>
              </label>
              <div className="input-icon-wrapper">
                <Calendar size={18} className="input-icon" />
                <input
                  id="edit-opp-deadline"
                  name="deadline"
                  type="date"
                  className="form-input with-icon"
                  value={formData.deadline}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="edit-opp-description" className="form-label">
              Description & Requirements <span className="text-required">*</span>
            </label>
            <div className="input-icon-wrapper">
              <FileText size={18} className="input-icon" style={{ top: '1.25rem' }} />
              <textarea
                id="edit-opp-description"
                name="description"
                rows="6"
                className="form-textarea with-icon"
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions-split">
            <Link to={`/opportunities/${id}`} className="btn btn-secondary btn-lg">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-accent btn-lg"
              disabled={saving}
            >
              {saving ? (
                <span className="btn-loading-content">
                  <span className="btn-spinner"></span>
                  Saving Changes...
                </span>
              ) : (
                <>
                  <Save size={18} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
