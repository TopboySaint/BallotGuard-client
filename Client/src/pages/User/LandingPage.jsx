import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  

  const navigate = useNavigate()
  // Features data
  const features = [
    {
      icon: "🔒",
      title: "Secure & Encrypted",
      description: "Military-grade encryption ensures your vote remains confidential and tamper-proof."
    },
    {
      icon: "⚡",
      title: "Instant Results",
      description: "Vote from anywhere and see real-time results as they come in."
    },
    {
      icon: "📱",
      title: "Accessible",
      description: "Cast your vote from any device, making participation easier than ever."
    },
    {
      icon: "🌍",
      title: "Global Reach",
      description: "Participate in elections regardless of your physical location."
    }
  ];

  // How it works steps
  const steps = [
    {
      step: "01",
      title: "Register & Verify",
      description: "Create your secure account with identity verification"
    },
    {
      step: "02",
      title: "Browse Elections",
      description: "View all available elections and candidates"
    },
    {
      step: "03",
      title: "Cast Your Vote",
      description: "Make your selection in a simple, intuitive interface"
    },
    {
      step: "04",
      title: "Confirm & Submit",
      description: "Review your choices and submit your secure ballot"
    }
  ];

  // Testimonials
  const testimonials = [
    {
      quote: "Voting has never been this convenient. The interface is intuitive and the process is secure.",
      author: "Alex Johnson",
      role: "First-time voter"
    },
    {
      quote: "As someone with mobility issues, this platform has given me back my voting independence.",
      author: "Maria Rodriguez",
      role: "Accessibility advocate"
    },
    {
      quote: "The transparency and security measures give me complete confidence in the process.",
      author: "Dr. James Wilson",
      role: "Cybersecurity expert"
    }
  ];

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="w-full px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#007f2b' }}>
              <span className="font-bold text-sm sm:text-base">V</span>
            </div>
            <span className="text-lg sm:text-xl font-bold">VoteSecure</span>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            <a href="#features" className="hover:transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.target.style.color = '#007f2b'} onMouseLeave={(e) => e.target.style.color = 'inherit'}>Features</a>
            <a href="#how-it-works" className="hover:transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.target.style.color = '#007f2b'} onMouseLeave={(e) => e.target.style.color = 'inherit'}>How It Works</a>
            <a href="#testimonials" className="hover:transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.target.style.color = '#007f2b'} onMouseLeave={(e) => e.target.style.color = 'inherit'}>Testimonials</a>
            <a href="#faq" className="hover:transition-colors" style={{ color: 'inherit' }} onMouseEnter={(e) => e.target.style.color = '#007f2b'} onMouseLeave={(e) => e.target.style.color = 'inherit'}>FAQ</a>
          </div>
          
          {/* Desktop Login Button */}
          <div className="hidden md:flex space-x-4">
            <button onClick={()=>navigate('/signin')} className="bg-[#007f2b] px-4 py-2 rounded-lg border transition-colors" style={{ borderColor: '#007f2b' }} onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0, 127, 43, 0.2)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
              Log In
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 space-y-4">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2 hover:text-[#007f2b] transition-colors">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-2 hover:text-[#007f2b] transition-colors">How It Works</a>
            <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="block py-2 hover:text-[#007f2b] transition-colors">Testimonials</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block py-2 hover:text-[#007f2b] transition-colors">FAQ</a>
            <button onClick={()=>navigate('/signin')} className="w-full bg-[#007f2b] px-4 py-2 rounded-lg border transition-colors" style={{ borderColor: '#007f2b' }}>
              Log In
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Video */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          preload="auto" 
          className="absolute inset-0 w-full h-full object-cover z-0"
          src="https://res.cloudinary.com/dmahzfixo/video/upload/v1759417341/Voting_lbizvg.mp4"
        />
        
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        
        {/* Content */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-6 leading-tight text-white">
            Secure Digital Voting for the <span style={{ color: '#007f2b' }}>Modern Era</span>
          </h1>
          <p className="text-base sm:text-xl text-gray-200 mb-8 max-w-2xl mx-auto px-4">
            Empowering democracy through technology. Cast your vote securely from anywhere with our cutting-edge e-voting platform.
          </p>
          <div className="flex justify-center">
            <button onClick={()=>navigate('/signin')} className="px-8 py-2.5 sm:px-12 sm:py-3 rounded-lg transition-colors font-medium text-sm sm:text-base" style={{ backgroundColor: '#007f2b' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#006622'} onMouseLeave={(e) => e.target.style.backgroundColor = '#007f2b'}>
              Vote Now
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-black/50">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Our Platform</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              We've built the most secure, accessible, and user-friendly e-voting system available today.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 hover:from-gray-700 hover:to-gray-800 transition-all duration-300 border border-gray-800"
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(0, 127, 43, 0.5)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgb(31, 41, 55)'}
              >
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Casting your vote is simple, secure, and takes just a few minutes.
            </p>
          </div>
          
          <div className="relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gray-800 transform -translate-y-1/2"></div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="relative z-10">
                  <div className="bg-gradient-to-br from-gray-800 to-black rounded-xl p-6 border border-gray-800 text-center">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#007f2b' }}>
                      <span className="font-bold">{step.step}</span>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                    <p className="text-gray-400">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-black/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Voters Say</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Hear from users who have experienced the future of voting.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-gray-800 to-black rounded-2xl p-8 md:p-12 relative overflow-hidden">
              {/* Animated background elements */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-500/10 rounded-full blur-xl"></div>
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-emerald-500/10 rounded-full blur-xl"></div>
              
              <div className="relative z-10">
                <div className="text-5xl mb-6" style={{ color: '#007f2b' }}>"</div>
                <p className="text-xl md:text-2xl mb-8 italic">
                  {testimonials[currentSlide].quote}
                </p>
                <div>
                  <p className="font-semibold text-lg">{testimonials[currentSlide].author}</p>
                  <p style={{ color: '#007f2b' }}>{testimonials[currentSlide].role}</p>
                </div>
                
                <div className="flex justify-center mt-8 space-x-2">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: index === currentSlide ? '#007f2b' : 'rgb(55, 65, 81)' }}
                    ></button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-gradient-to-br from-gray-900 to-black">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Get answers to common questions about our secure e-voting platform.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-semibold mb-3" style={{ color: '#007f2b' }}>How secure is online voting?</h3>
              <p className="text-gray-300">Our platform uses military-grade encryption, blockchain verification, and multi-factor authentication to ensure your vote is completely secure and anonymous.</p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-semibold mb-3" style={{ color: '#007f2b' }}>Can I verify my vote was counted?</h3>
              <p className="text-gray-300">Yes! You'll receive a unique receipt code that allows you to verify your vote was recorded correctly without compromising your privacy.</p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-semibold mb-3" style={{ color: '#007f2b' }}>What devices can I use to vote?</h3>
              <p className="text-gray-300">Our platform works on any device - smartphones, tablets, laptops, or desktop computers. All you need is an internet connection and a web browser.</p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-semibold mb-3" style={{ color: '#007f2b' }}>How do I register to vote?</h3>
              <p className="text-gray-300">Click "Log In" to register using your Google account. We'll verify your identity and eligibility automatically through secure government databases.</p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-semibold mb-3" style={{ color: '#007f2b' }}>When are voting results available?</h3>
              <p className="text-gray-300">Results are available in real-time as votes are cast. Final results are published immediately when voting closes, with full transparency and audit trails.</p>
            </div>
            
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-semibold mb-3" style={{ color: '#007f2b' }}>Is my personal information protected?</h3>
              <p className="text-gray-300">Absolutely. We use zero-knowledge protocols to verify your eligibility without storing personal data. Your vote remains completely anonymous and private.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="bg-gradient-to-r to-black rounded-2xl p-8 md:p-12 text-center max-w-4xl mx-auto border" style={{ backgroundImage: 'linear-gradient(to right, rgba(0, 127, 43, 0.3), black)', borderColor: 'rgba(0, 127, 43, 0.5)' }}>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Make Your Voice Heard?</h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Join millions of voters who have already experienced the future of secure, accessible voting.
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <button onClick={()=>navigate('/signin')} className="px-8 py-3 rounded-lg transition-colors font-medium" style={{ backgroundColor: '#007f2b' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#006622'} onMouseLeave={(e) => e.target.style.backgroundColor = '#007f2b'}>
                Register to Vote
              </button>
              <button className="px-8 py-3 rounded-lg border transition-colors" style={{ borderColor: '#007f2b' }} onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0, 127, 43, 0.2)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                Learn About Security
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black border-t border-gray-800">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-6 md:mb-0">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#007f2b' }}>
                <span className="font-bold text-sm">V</span>
              </div>
              <span className="text-lg font-bold">VoteSecure</span>
            </div>
            
            <div className="flex space-x-6 mb-6 md:mb-0">
              <a href="#" className="text-gray-400 transition-colors" onMouseEnter={(e) => e.target.style.color = '#007f2b'} onMouseLeave={(e) => e.target.style.color = 'rgb(156, 163, 175)'}>Privacy Policy</a>
              <a href="#" className="text-gray-400 transition-colors" onMouseEnter={(e) => e.target.style.color = '#007f2b'} onMouseLeave={(e) => e.target.style.color = 'rgb(156, 163, 175)'}>Terms of Service</a>
              <a href="#" className="text-gray-400 transition-colors" onMouseEnter={(e) => e.target.style.color = '#007f2b'} onMouseLeave={(e) => e.target.style.color = 'rgb(156, 163, 175)'}>Contact</a>
            </div>
            
            <div className="text-gray-500 text-sm">
              © 2023 VoteSecure. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;