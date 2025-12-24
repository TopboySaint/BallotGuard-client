import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google'
import axios from 'axios'

const CLIENT_ID = "51824550541-c7pd925t1vlc2js4cube9c3vj9c2gh7c.apps.googleusercontent.com"

// Setup global axios interceptors for handling expired tokens
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const currentPath = window.location.pathname;
      
      // Check if it's an admin route
      if (currentPath.includes('/admindash')) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin';
      } 
      // Check if it's a user route
      else if (currentPath.includes('/home') || currentPath.includes('/results')) {
        localStorage.removeItem('auth_token');
        window.location.href = '/signin';
      }
    }
    return Promise.reject(error);
  }
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={CLIENT_ID}>
      <BrowserRouter>
    <App />
    </BrowserRouter>
    </GoogleOAuthProvider>
  </StrictMode>,
)
