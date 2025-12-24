import React from 'react'
import Signin from './pages/User/Signin'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/User/Home'
import AdminDashboard from './pages/Admin/AdminDashboard'
import LandingPage from './pages/User/LandingPage'
import Results from './pages/User/Results'
import AdminLogin from './pages/Admin/AdminLogin'
import { isTokenExpired } from './utils/tokenUtils'

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('auth_token')
  
  if (!token || isTokenExpired(token)) {
    if (token) {
      localStorage.removeItem('auth_token')
    }
    return <Navigate to="/signin" replace />
  }
  return children
}

const ProtectedAdminRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken')
  
  if (!token || isTokenExpired(token)) {
    if (token) {
      localStorage.removeItem('adminToken')
    }
    return <Navigate to="/admin" replace />
  }
  return children
}

const App = () => {
  return (
    <>
    <Routes>
      <Route path='/' element={<LandingPage/>}/>
      <Route path='/admin' element={<AdminLogin/>}/>
      <Route path="/admindash" element={
        <ProtectedAdminRoute>
          <AdminDashboard/>
        </ProtectedAdminRoute>
      }/>
      <Route path="/signin" element={<Signin/>}/>
      <Route path="/home" element={
        <ProtectedRoute>
          <Home/>
        </ProtectedRoute>
      }/>
      <Route path="/results" element={
        <ProtectedRoute>
          <Results/>
        </ProtectedRoute>
      }/>
      <Route path="/results/:electionId" element={
        <ProtectedRoute>
          <Results/>
        </ProtectedRoute>
      }/>
      {/* Catch all - redirect to landing page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    
    </>
  )
}

export default App