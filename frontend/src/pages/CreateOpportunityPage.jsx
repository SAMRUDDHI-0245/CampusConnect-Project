import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Plus, 
  Calendar, 
  FileText, 
  Type, 
  Tag, 
  AlertCircle, 
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { createOpportunity } from '../services/opportunityApi';
import { useAuth } from '../hooks/useAuth';

export default function CreateOpportunityPage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'PROJECT',
    deadline: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { token } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim()) {
      setError('Opportunity title is required.');
      return;
    }

    if (!formData.description.trim()) {
      setError('Opportunity description is required.');
      return;
    }

    if (!formData.type) {
      setError('Opportunity type is required.');
      return;
    }

    setLoading(true);

    const result = await createOpportunity(formData, token);

    setLoading(false);

    if (result.success && result.data) {
      navigate(`/opportunities/${result.data.id}`, {
        state: {
          successMessage: 'Opportunity created successfully!'
        }
      });
    } else {
      setError(result.message || 'Failed to create opportunity. Please check all fields.');
    }
  };

  return (
    <div className="page-wrapper container container-narrow">
      <div className="detail-back-bar">
        <Link to="/opportunities" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Opportunities</span>
        </Link>
      </div>

      <div className="card form-page-card">
        <div className="form-page-header">
          <div className="auth-icon-circle">
            <Plus size={22} />
          </div>
          <h1 className="form-page-title">Post New Opportunity</h1>
          <p className="form-page-subtitle">
            Share a project collaboration, team opening, or campus event with students.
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
            <label htmlFor="opp-title" className="form-label">
              Opportunity Title <span className="text-required">*</span>
            </label>
            <div className="input-icon-wrapper">
              <Type size={18} className="input-icon" />
              <input
                id="opp-title"
                name="title"
                type="text"
                className="form-input with-icon"
                placeholder="e.g. Looking for React Developer for Hackathon Team"
                value={formData.title}
                onChange={handleChange}
                required
                autoFocus
              />
            </div>
          </div>

          {/* Type & Deadline Row */}
          <div className="form-grid-row">
            {/* Type */}
            <div className="form-group">
              <label htmlFor="opp-type" className="form-label">
                Opportunity Type <span className="text-required">*</span>
              </label>
              <div className="input-icon-wrapper">
                <Tag size={18} className="input-icon" />
                <select
                  id="opp-type"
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
              <label htmlFor="opp-deadline" className="form-label">
                Application Deadline <span className="text-optional">(Optional)</span>
              </label>
              <div className="input-icon-wrapper">
                <Calendar size={18} className="input-icon" />
                <input
                  id="opp-deadline"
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
            <label htmlFor="opp-description" className="form-label">
              Description & Requirements <span className="text-required">*</span>
            </label>
            <div className="input-icon-wrapper">
              <FileText size={18} className="input-icon" style={{ top: '1.25rem' }} />
              <textarea
                id="opp-description"
                name="description"
                rows="6"
                className="form-textarea with-icon"
                placeholder="Detail what your project is about, the specific skills or roles you need, expected time commitment, and how to collaborate..."
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions-split">
            <Link to="/opportunities" className="btn btn-secondary btn-lg">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-accent btn-lg"
              disabled={loading}
            >
              {loading ? (
                <span className="btn-loading-content">
                  <span className="btn-spinner"></span>
                  Publishing...
                </span>
              ) : (
                <>
                  <span>Publish Opportunity</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
