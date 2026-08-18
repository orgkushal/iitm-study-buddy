import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import iitm_logo from '../static/iitm_logo-removebg-preview.png';
import './Login.css'; // Import external CSS

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    if (token && userRole) {
      navigate(userRole === 'student' ? '/home' : '/Coursemanagement');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post('http://127.0.0.1:5000/login', { email, password });

      if (response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('userRole', response.data.role);
        navigate(response.data.redirect);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setError('Invalid email or password. Please try again.');
      } else {
        setError('An error occurred. Please try again later.');
      }
    }
  };

  return (
    <div className="login-container">
      <div className="header">
        <img src={iitm_logo} alt="IIT Madras Logo" className="logo" />
        <div className="title">
          <h1>IIT Madras</h1>
          <p>Degree in Data Science and Applications</p>
        </div>
      </div>

      <div className="login-box">
        <img src={iitm_logo} alt="User Icon" className="user-icon" />
        <h2>Login to Your Account</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
              className='login-input'
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className='login-input'
              placeholder="Enter your password"
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className='login-button'>Login</button>
          <div className="forgot-password">
            <a href="#"><strong>Forget Password</strong></a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
