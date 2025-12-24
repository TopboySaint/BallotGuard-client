import React from 'react'
import { GoogleLogin } from "@react-oauth/google"
// import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import axios from '../../axios'; // Using configured axios instance
import { useState } from 'react';

const Signin = () => {
    const [error, setError] = useState(null)
    const navigate = useNavigate()
    // const url = 'http://localhost:8888/auth/google/verify'
    const url = '/auth/google/verify'


    const handleGoogleSuccess = async (credentialResponse) => {
      try {
        setError(null)
      const response = await axios.post(url, {credential: credentialResponse.credential})
      if (response.data.token) {
        localStorage.setItem('auth_token', response.data.token)
        navigate('/home')
      }
      } catch (error) {
        setError(error.response?.data?.error || 'Login failed. Please try again.');
      }
    }

  return (
    <div className="min-h-screen bg-black flex relative overflow-hidden">
      {/* Back to Home Link */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
        <button onClick={() => navigate('/')} className="flex items-center text-gray-300 hover:text-white transition-colors duration-300 bg-black/20 backdrop-blur-sm p-2 rounded-lg text-sm sm:text-base">
          <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1.707-11.707a1 1 0 00-1.414-1.414L6.586 10l3.707 3.707a1 1 0 001.414-1.414L9.414 10l2.293-2.293z" clipRule="evenodd" />
          </svg>
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Back</span>
        </button>
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 rounded-full opacity-20 blur-3xl animate-pulse" style={{ backgroundColor: '#007f2b' }}></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full opacity-15 blur-3xl animate-pulse" style={{ backgroundColor: '#007f2b', animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full opacity-10 blur-2xl animate-pulse" style={{ backgroundColor: '#007f2b', animationDelay: '4s' }}></div>
        
        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #007f2b 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-center items-center p-12">
        <div className="max-w-lg text-center">
          {/* Large Logo */}
          <div className="mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-8 shadow-2xl relative overflow-hidden" style={{ backgroundColor: '#007f2b' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/20"></div>
            <svg className="w-12 h-12 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          
          {/* Branding Text */}
          <h1 className="text-5xl font-black text-white mb-6 leading-tight">
            Secure Digital <span style={{ color: '#007f2b' }}>Voting</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 leading-relaxed">
            Your voice matters. Join the future of democratic participation with our secure, transparent voting platform.
          </p>
          
          {/* Features List */}
          <div className="space-y-4 text-left">
            {[
              { icon: "🔒", text: "End-to-end encryption" },
              { icon: "⚡", text: "Real-time results" },
              { icon: "🌍", text: "Vote from anywhere" },
              { icon: "🛡️", text: "Identity verification" }
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-4 text-gray-300">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 127, 43, 0.2)' }}>
                  <span className="text-lg">{feature.icon}</span>
                </div>
                <span className="font-medium">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Sign In Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-md">
          {/* Mobile Logo (visible on small screens) */}
          <div className="lg:hidden text-center mb-8">
            <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-xl" style={{ backgroundColor: '#007f2b' }}>
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">Secure Voting</h2>
          </div>

          {/* Sign In Card */}
          <div className="bg-white rounded-3xl shadow-2xl p-8 relative overflow-hidden">
            {/* Card Header Decoration */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-current to-transparent" style={{ color: '#007f2b' }}></div>
            
            {/* Welcome Text */}
            <div className="text-center mb-8">
              <h3 className="text-3xl font-black mb-2" style={{ color: '#007f2b' }}>Welcome Back</h3>
              <p className="text-gray-600 text-base">Sign in to access your voting dashboard</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 border-2 border-red-200 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <p className="text-red-700 font-semibold text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* Google Sign In Section */}
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-gray-700 text-sm mb-6 font-medium">Continue with your Google account</p>
                
                {/* Custom Google Sign In Button */}
                <div className="relative group w-full">
                  <div className="absolute inset-0 rounded-2xl blur-lg opacity-25 group-hover:opacity-40 transition-opacity" style={{ backgroundColor: '#007f2b' }}></div>
                  <div className="relative rounded-2xl p-1 shadow-lg w-full" style={{ background: 'linear-gradient(135deg, #007f2b 0%, #00a037 100%)' }}>
                    <div className="bg-white rounded-xl w-full flex justify-center items-center p-2">
                      <div className="w-full flex justify-center">
                        <GoogleLogin
                          onSuccess={handleGoogleSuccess}
                          onError={() => {
                            setError('Google Sign-In failed. Please try again.');
                          }}
                          theme="outline"
                          size="large"
                          text="signin_with"
                          shape="rectangular"
                          width="100%"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500 font-medium">Powered by secure technology</span>
                </div>
              </div>

              {/* Security Features */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: "🔐", title: "Encrypted", desc: "Your data is protected" },
                  { icon: "✅", title: "Verified", desc: "Identity confirmed" },
                  { icon: "🛡️", title: "Secure", desc: "Military-grade security" },
                  { icon: "🌟", title: "Trusted", desc: "By thousands of voters" }
                ].map((item, index) => (
                  <div key={index} className="text-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="text-lg mb-1">{item.icon}</div>
                    <div className="text-xs font-bold text-black">{item.title}</div>
                    <div className="text-xs text-gray-600">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-600 mb-4">
                New to our platform?{' '}
                <button 
                  onClick={() => navigate('/')}
                  className="font-bold transition-colors"
                  style={{ color: '#007f2b' }}
                  onMouseEnter={(e) => e.target.style.color = '#00a037'}
                  onMouseLeave={(e) => e.target.style.color = '#007f2b'}
                >
                  Learn More
                </button>
              </p>
              <p className="text-xs text-gray-500">
                Protected by industry-leading security standards
              </p>
            </div>
          </div>

          {/* Help Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Need assistance?{' '}
              <a 
                href="#" 
                className="font-semibold transition-colors"
                style={{ color: '#007f2b' }}
                onMouseEnter={(e) => e.target.style.color = '#00a037'}
                onMouseLeave={(e) => e.target.style.color = '#007f2b'}
              >
                Contact Support
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signin