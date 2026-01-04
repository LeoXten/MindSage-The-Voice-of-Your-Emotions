import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './AuthForm.css';

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, signup, googleSignIn } = useAuth();
  const navigate = useNavigate();

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setMessage('');
    setEmail('');
    setPassword('');
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      setMessage('Please fill in all fields');
      setMessageType('error');
      return;
    }
    
    setIsLoading(true);
    setMessage('');
    
    try {
      if (isLogin) {
        await login(email, password);
        setMessage('Login successful! Redirecting...');
        setMessageType('success');
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        await signup(email, password);
        setMessage('Account created successfully! Redirecting...');
        setMessageType('success');
        setTimeout(() => navigate('/dashboard'), 1500);
      }
    } catch (error) {
      setMessage(error.message || 'An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setMessage('');
    
    try {
      await googleSignIn();
      setTimeout(() => navigate('/dashboard'), 500);
    } catch (error) {
      setMessage(error.message || 'Google sign-in failed. Please try again.');
      setMessageType('error');
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <div 
          className="auth-back-icon"
          onClick={() => !isLoading && navigate('/')}
          aria-label="Back to home"
          style={{ cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.5 : 1 }}
        >
          {/* Left Arrow Icon */}
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              d="M15 18L9 12L15 6" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
        </div>
        
        <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
      </div>
      
      <form className="auth-form" onSubmit={handleEmailAuth}>
        <div className="input-group">
          <label className="input-label">Email Address</label>
          <input 
            type="email" 
            placeholder="you@example.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
            disabled={isLoading}
          />
        </div>
        
        <div className="input-group">
          <label className="input-label">Password</label>
          <div className="password-container">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder={isLogin ? "Enter your password" : "Minimum 6 characters"} 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
              disabled={isLoading}
              minLength={6}
            />
            <button 
              type="button" 
              className="toggle-password"
              onClick={togglePasswordVisibility}
              disabled={isLoading}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        
        <button 
          type="submit" 
          className="auth-btn"
          disabled={isLoading}
        >
          {isLoading ? (
            <span>Processing...</span>
          ) : (
            <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
          )}
        </button>
      </form>

      <div className="divider">
        <span>or continue with</span>
      </div>

      <button 
        className="auth-btn google-btn" 
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        <span className="google-icon"></span>
        <span>Google</span>
      </button>

      <p className="toggle-text">
        {isLogin ? "Don't have an account?" : "Already have an account?"}
        <span className="toggle-link" onClick={toggleMode}>
          {isLogin ? ' Sign up' : ' Sign in'}
        </span>
      </p>

      {message && (
        <div className={`message ${messageType}`}>
          {message}
        </div>
      )}
    </div>
  );
};

export default AuthForm;