import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './utils/i18n.js'
import axios from 'axios'

// Global Axios interceptor for JWT
axios.interceptors.request.use(config => {
  const admin = JSON.parse(localStorage.getItem('Admin') || '{}');
  const user = JSON.parse(localStorage.getItem('User') || '{}');
  const token = admin.token || user.token;
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

