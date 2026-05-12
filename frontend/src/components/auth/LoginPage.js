import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const [email,    setEmail]    = useState('faculty@dept.edu');
  const [password, setPassword] = useState('password123');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
    } catch(err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="nexus-login-bg">
      {/* Animated background blobs */}
      <div className="nexus-blob nexus-blob-1" />
      <div className="nexus-blob nexus-blob-2" />
      <div className="nexus-blob nexus-blob-3" />

      <div className="fade-in nexus-login-card">
        {/* Logo + Brand */}
        <div className="nexus-login-brand">
          <div className="nexus-login-logo-wrap">
            <img src="/nexus-logo.png" alt="NEXUS Logo" className="nexus-login-logo" />
          </div>
          <h1 className="nexus-login-title">NEXUS</h1>
          <p className="nexus-login-sub">Faculty Portal</p>
          <p className="nexus-login-desc">Department Learning Management System</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="faculty@dept.edu"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <div style={{ textAlign: 'right', marginBottom: 20 }}>
            <span style={{ fontSize: 12, color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}>
              Forgot password?
            </span>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg nexus-login-btn"
          >
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <p className="nexus-login-footer">
          Secured with JWT · Role-based access control
        </p>
      </div>
    </div>
  );
}
