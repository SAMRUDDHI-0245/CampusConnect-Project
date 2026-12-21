import { useState, useEffect } from 'react';
import { 
  User, 
  BookOpen, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Save,
  Mail,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchProfile, updateProfile } from '../services/profileApi';
import { getUserInitials, formatDate } from '../utils/opportunityUtils';

export default function ProfilePage() {
  const { user, token, updateUser, isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    branch: user?.branch || '',
    year: user?.year ? String(user.year) : ''
  });

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    async function loadProfile() {
      if (!token) return;
      setLoading(true);
      setError(null);

      const result = await fetchProfile(token);
      if (result.success && result.data) {
        setProfileData(result.data);
        setFormData({
          name: result.data.name || '',
          bio: result.data.bio || '',
          branch: result.data.branch || '',
          year: result.data.year ? String(result.data.year) : ''
        });
        updateUser(result.data);
      } else {
        setError(result.message || 'Unable to load profile data.');
      }
      setLoading(false);
    }

    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
    if (success) setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!formData.name.trim()) {
      setError('Full Name is required.');
      return;
    }

    setSaving(true);

    const result = await updateProfile(formData, token);

    setSaving(false);

    if (result.success && result.data) {
      setSuccess('Profile updated successfully!');
      setProfileData(result.data);
      updateUser(result.data);
    } else {
      setError(result.message || 'Failed to update profile.');
    }
  };

  const initials = getUserInitials(formData.name || user?.name || 'Student');
  const memberSince = formatDate(profileData?.created_at || user?.created_at);

  return (
    <div className="page-wrapper container">
      <div className="page-header">
        <div>
          <div className="header-pill-badge">
            <Sparkles size={13} />
            <span>Account Settings</span>
          </div>
          <h1 className="page-title">Student Profile</h1>
          <p className="page-subtitle">
            Manage your personal academic information, interests, and campus presence.
          </p>
        </div>
      </div>

      <div className="profile-layout-grid">
        {/* Left Column: Profile Card Overview */}
        <div className="card profile-overview-card">
          {/* Initials-based Avatar */}
          <div className="profile-avatar-initials" aria-label={`Avatar for ${formData.name || 'User'}`}>
            <span>{initials}</span>
          </div>

          <h2 className="profile-overview-name">{profileData?.name || formData.name || user?.name || 'Student'}</h2>
          <p className="profile-overview-email">{profileData?.email || user?.email}</p>
          
          <div className="profile-role-badge-wrapper">
            <span className={`badge ${isAdmin ? 'badge-warning' : 'badge-indigo'}`}>
              {isAdmin ? (
                <>
                  <ShieldCheck size={12} />
                  ADMINISTRATOR
                </>
              ) : (
                'STUDENT'
              )}
            </span>
          </div>

          {/* Academic & Profile Details Overview */}
          <div className="profile-stats-summary">
            <div className="summary-stat-row">
              <span className="stat-label">Department:</span>
              <span className="stat-val">{formData.branch || 'Not specified'}</span>
            </div>
            <div className="summary-stat-row">
              <span className="stat-label">Academic Year:</span>
              <span className="stat-val">
                {formData.year ? `Year ${formData.year}` : 'Not specified'}
              </span>
            </div>
            {memberSince && (
              <div className="summary-stat-row">
                <span className="stat-label">Member Since:</span>
                <span className="stat-val">{memberSince}</span>
              </div>
            )}
          </div>

          {/* Bio Preview if set */}
          {formData.bio && (
            <div className="profile-bio-box">
              <span className="profile-bio-label">About Me</span>
              <p className="profile-bio-text">{formData.bio}</p>
            </div>
          )}
        </div>

        {/* Right Column: Edit Profile Form */}
        <div className="card profile-form-card">
          <div className="profile-form-header">
            <h3 className="card-section-title">Edit Details</h3>
            <p className="section-sub-desc">
              Update your profile details visible to team and project creators.
            </p>
          </div>

          {success && (
            <div className="auth-alert auth-alert-success" role="status">
              <CheckCircle2 size={18} className="alert-icon" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="auth-alert auth-alert-error" role="alert">
              <AlertCircle size={18} className="alert-icon" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="auth-loading-state" style={{ minHeight: '200px' }}>
              <div className="auth-spinner"></div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {/* Name */}
              <div className="form-group">
                <label htmlFor="profile-name" className="form-label">
                  Full Name <span className="text-required">*</span>
                </label>
                <div className="input-icon-wrapper">
                  <User size={18} className="input-icon" />
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    className="form-input with-icon"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Email (Read-only display) */}
              <div className="form-group">
                <label htmlFor="profile-email" className="form-label">
                  College Email <span className="text-optional">(Read-only)</span>
                </label>
                <div className="input-icon-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="profile-email"
                    type="email"
                    className="form-input with-icon input-readonly"
                    value={profileData?.email || user?.email || ''}
                    disabled
                    readOnly
                  />
                </div>
              </div>

              {/* Bio */}
              <div className="form-group">
                <label htmlFor="profile-bio" className="form-label">
                  Bio & Technical Interests <span className="text-optional">(Optional)</span>
                </label>
                <div className="input-icon-wrapper">
                  <FileText size={18} className="input-icon" style={{ top: '1.25rem' }} />
                  <textarea
                    id="profile-bio"
                    name="bio"
                    rows="4"
                    className="form-textarea with-icon"
                    placeholder="Describe your technical interests, skills, or projects you enjoy building..."
                    value={formData.bio}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>

              {/* Branch & Year */}
              <div className="form-grid-row">
                <div className="form-group">
                  <label htmlFor="profile-branch" className="form-label">
                    Department / Branch
                  </label>
                  <div className="input-icon-wrapper">
                    <BookOpen size={18} className="input-icon" />
                    <select
                      id="profile-branch"
                      name="branch"
                      className="form-select with-icon"
                      value={formData.branch}
                      onChange={handleChange}
                    >
                      <option value="">Select Branch</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Computer Engineering">Computer Engineering</option>
                      <option value="Electronics & Telecom">Electronics & Telecom</option>
                      <option value="Electrical Engineering">Electrical Engineering</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Civil Engineering">Civil Engineering</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="profile-year" className="form-label">
                    Academic Year
                  </label>
                  <div className="input-icon-wrapper">
                    <Calendar size={18} className="input-icon" />
                    <select
                      id="profile-year"
                      name="year"
                      className="form-select with-icon"
                      value={formData.year}
                      onChange={handleChange}
                    >
                      <option value="">Select Year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-actions-right">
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
          )}
        </div>
      </div>
    </div>
  );
}
