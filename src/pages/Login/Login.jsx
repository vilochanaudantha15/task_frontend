import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  FiMail, 
  FiLock, 
  FiEye, 
  FiEyeOff,
  FiLogIn,
  FiLoader
} from 'react-icons/fi';
import '../../scss/login.scss'; // Import the CSS file

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const Login = ({ setUser }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setErrors({});

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Save token to localStorage (for API calls)
      localStorage.setItem('token', data.token);
      
      // Save token to sessionStorage (for app state)
      sessionStorage.setItem('authToken', data.token);
      
      // Save user info to both storages
      if (data.user) {
        const userData = JSON.stringify(data.user);
        localStorage.setItem('user', userData);
        sessionStorage.setItem('userData', userData);
        
        // Update app state
        if (setUser) {
          setUser(data.user);
        }
        
        // Show success message
        toast.success('Login successful!', {
          position: "top-center",
          autoClose: 2000,
        });
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Show error message
      toast.error(error.message || 'Login failed. Please try again.', {
        position: "top-center",
        autoClose: 3000,
      });
      
      // Set error for form
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormData({
      email: 'admin@example.com',
      password: 'password123'
    });
    
    setLoading(true);
    
    try {
      // Try demo credentials
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'admin@example.com',
          password: 'password123'
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Save tokens
        localStorage.setItem('token', data.token);
        sessionStorage.setItem('authToken', data.token);
        
        if (data.user) {
          const userData = JSON.stringify(data.user);
          localStorage.setItem('user', userData);
          sessionStorage.setItem('userData', userData);
          
          if (setUser) {
            setUser(data.user);
          }
        }
        
        toast.success('Demo login successful!', {
          position: "top-center",
          autoClose: 2000,
        });
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        // If demo credentials don't work, show registration info
        toast.info('Demo account not found. Please register first.', {
          position: "top-center",
          autoClose: 4000,
        });
      }
    } catch (error) {
      toast.error('Server not responding. Please check backend.', {
        position: "top-center",
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="logo">
            <FiLogIn size={40} />
          </div>
          <h1>Welcome Back</h1>
          <p className="subtitle">Sign in to your inventory management account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <FiMail className="input-icon" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                disabled={loading}
              />
            </div>
            {errors.email && (
              <div className="error-message">{errors.email}</div>
            )}
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password && (
              <div className="error-message">{errors.password}</div>
            )}
          </div>

          {errors.submit && (
            <div className="error-message submit-error">
              {errors.submit}
            </div>
          )}

          <button
            type="submit"
            className="btn-login"
            disabled={loading}
          >
            {loading ? (
              <>
                <FiLoader className="spinner" />
                Signing In...
              </>
            ) : (
              <>
                <FiLogIn />
                Sign In
              </>
            )}
          </button>

          <div className="demo-section">
            <p className="demo-text">Don't have an account? Try demo:</p>
            <button
              type="button"
              className="btn-demo"
              onClick={handleDemoLogin}
              disabled={loading}
            >
              {loading ? (
                <FiLoader className="spinner" />
              ) : (
                'Login as Demo User'
              )}
            </button>
          </div>

          <div className="form-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/signup" className="link">
                Sign up here
              </Link>
            </p>
            <p>
              <Link to="/" className="link">
                ← Back to Home
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;