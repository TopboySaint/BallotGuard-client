import React, { useEffect, useCallback } from "react";
import { jwtDecode } from "jwt-decode";
import { useState } from "react";
import axios from "../../axios"; // Using configured axios instance
import ElectionStatus from "../../Components/ElectionStatus";
import Chart from '../../Components/Chart';
import { useNavigate } from "react-router-dom";

const Home = () => {
  const [username, setUsername] = useState("");
  const [userPicture, setUserPicture] = useState('')
  const [elections, setElections] = useState([])
  const [filteredElections, setFilteredElections] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedCandidates, setSelectedCandidates] = useState({}) // Track selected candidates per election
  

  // const url = "http://localhost:8888/election";
  const url = "/election";

  const navigate = useNavigate()

  const handleSignOut = () => {
    localStorage.removeItem('auth_token');
    navigate('/signin');
  };

  useEffect(() => {
    try {
      const userDetails = localStorage.getItem("auth_token");
      // console.log(userDetails);
      const response = jwtDecode(userDetails);
      console.log('Decoded JWT:', response);
      console.log('Picture URL:', response.picture);
      setUsername(response.name);
      setUserPicture(response.picture)
    } catch (error) {
      console.log(error);
    }

    fetchElections()
  }, []);

  const getElectionStatus = (election) => {
    const now = new Date();
    const startDate = new Date(election.startDate);
    const endDate = new Date(election.endDate);

    if (now < startDate) return 'upcoming';
    if (now >= startDate && now <= endDate) return 'active';
    return 'completed';
  };

  const filterElections = useCallback(() => {
    const electionsWithStatus = elections.map(election => ({
      ...election,
      status: getElectionStatus(election)
    }));
    
    if (statusFilter === 'all') {
      setFilteredElections(electionsWithStatus);
    } else {
      setFilteredElections(electionsWithStatus.filter(election => election.status === statusFilter));
    }
  }, [elections, statusFilter]);

  // Filter elections when elections or filter changes
  useEffect(() => {
    filterElections()
  }, [elections, statusFilter, filterElections]);

  const fetchElections = () => {
    axios.get(url)
    .then((response) => {
      console.log(response);
      setElections(response.data.elections)
    })
    .catch((error) => {
      console.error(error);
    });
  };

  const handleCandidateSelect = (electionId, candidateIndex, candidate) => {
    setSelectedCandidates(prev => ({
      ...prev,
      [electionId]: {
        id: candidate._id || `${electionId}-candidate-${candidateIndex}`, // Use actual ID or create one
        name: candidate.candidatesName,
        party: candidate.politicalParty,
        index: candidateIndex
      }
    }));
  };

  const handleVote = async (election) => {
    const selectedCandidate = selectedCandidates[election._id];
    
    if (!selectedCandidate) {
      alert('Please select a candidate before voting.');
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      // const response = await axios.post('http://localhost:8888/vote', {
      const response = await axios.post('/vote', {
        electionId: election._id,
        candidateId: selectedCandidate.id,
        candidateName: selectedCandidate.name
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

    if (response.data.success) {
      // Remove the selected candidate after successful vote
      setSelectedCandidates(prev => {
        const updated = { ...prev };
        delete updated[election._id];
        return updated;
      });

      // Navigate to results page immediately
      navigate(`/results/${election._id}`)
    }
  } catch (error) {
    console.error('Voting error:', error);
    alert(error.response?.data?.message || 'Failed to cast vote. Please try again.');
  }
    // console.log('Voting for election:', election);
    // console.log('Selected candidate:', selectedCandidate);
    // alert(`Voting for candidate: ${selectedCandidate.name} in election: ${election.electionTitle}`);
  };

  const isVoteEnabled = (election) => {
    return election.status === 'active' && selectedCandidates[election._id];
  };

  const getElectionCounts = () => {
    const electionsWithStatus = elections.map(election => ({
      ...election,
      status: getElectionStatus(election)
    }));
    
    const active = electionsWithStatus.filter(e => e.status === 'active').length;
    const upcoming = electionsWithStatus.filter(e => e.status === 'upcoming').length;
    const completed = electionsWithStatus.filter(e => e.status === 'completed').length;
    return { active, upcoming, completed, total: elections.length };
  };

  return (
    <>
      {/* Black & Green Header */}
      <div className="bg-black shadow-2xl relative overflow-hidden border-b-4" style={{ borderColor: '#00802b' }}>
        {/* Decorative pattern overlay */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-40 h-40 rounded-full -translate-x-20 -translate-y-20" style={{ backgroundColor: '#00802b' }}></div>
          <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full translate-x-30 translate-y-30" style={{ backgroundColor: '#00802b' }}></div>
        </div>
        
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center md:justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-5">
              <div className="bg-white rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xl transform hover:scale-110 transition-transform duration-300" style={{ boxShadow: '0 0 30px rgba(0, 128, 43, 0.3)' }}>
                <svg className="w-6 h-6 sm:w-10 sm:h-10" style={{ color: '#00802b' }} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight mb-1">Welcome, {username}</h2>
                <p className="text-gray-300 text-xs sm:text-base font-semibold flex items-center gap-2">
                  <svg className="w-5 h-5" style={{ color: '#00802b' }} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                  </svg>
                  Your Voice. Your Choice. Your Democracy.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-6">
              <div className="relative group">
                <div className="absolute inset-0 rounded-full blur-lg opacity-75 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: '#00802b' }}></div>
                <div className="absolute inset-0 animate-pulse rounded-full" style={{ backgroundColor: 'rgba(0, 128, 43, 0.3)' }}></div>
              {userPicture ? (
                <img 
                  src={userPicture} 
                  alt="User profile" 
                  className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border-4 border-white shadow-2xl transform group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    console.error('Failed to load profile picture:', userPicture);
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border-4 border-white shadow-2xl transform group-hover:scale-110 transition-transform duration-300 bg-gray-700 items-center justify-center"
                style={{ display: userPicture ? 'none' : 'flex' }}
              >
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </div>
            </div>
              <button 
                onClick={handleSignOut}
                className="bg-white text-[#00802b] px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl font-black shadow-lg hover:bg-gray-100 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2 border-2 border-transparent hover:border-[#00802b]/20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
     
      {/* Main Content */}
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-6 py-10">
          {/* Page Title & Quick Actions */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10">
            <div>
              <h1 className="text-5xl font-black mb-2 text-black">
                Available Elections
              </h1>
              <p className="text-lg font-medium flex items-center gap-2 text-gray-700">
                <svg className="w-5 h-5" style={{ color: '#00802b' }} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
                Participate in democracy, one vote at a time
              </p>
            </div>
            
            {/* Quick access to active results list */}
            <div className="mt-4 md:mt-0">
              <button
                onClick={() => navigate('/results')}
                style={{ backgroundColor: '#00802b' }}
                className="inline-flex items-center gap-3 text-white font-bold px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 border-2 border-black/10"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className="text-lg">View Live Results</span>
              </button>
            </div>
          </div>
        
          {/* Black, White & Green Statistics Cards */}
          {elections.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {(() => {
                const counts = getElectionCounts();
                return (
                  <>
                    <div className="relative overflow-hidden group cursor-pointer">
                      <div className="absolute inset-0 rounded-3xl transform group-hover:scale-105 transition-transform duration-300 bg-black"></div>
                      <div className="relative bg-white rounded-3xl p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 border-4 border-black">
                        <div className="text-5xl font-black mb-3 text-black">{counts.total}</div>
                        <div className="text-xs font-bold uppercase tracking-widest" style={{ color: '#00802b' }}>Total Elections</div>
                        <div className="mt-4 w-16 h-1 mx-auto rounded-full bg-black"></div>
                      </div>
                    </div>
                    <div className="relative overflow-hidden group cursor-pointer">
                      <div className="absolute inset-0 rounded-3xl transform group-hover:scale-105 transition-transform duration-300" style={{ backgroundColor: '#00802b' }}></div>
                      <div className="relative bg-white rounded-3xl p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 border-4" style={{ borderColor: '#00802b' }}>
                        <div className="text-5xl font-black mb-3" style={{ color: '#00802b' }}>{counts.active}</div>
                        <div className="text-xs font-bold uppercase tracking-widest text-black">Active Now</div>
                        <div className="mt-4 w-16 h-1 mx-auto rounded-full" style={{ backgroundColor: '#00802b' }}></div>
                      </div>
                    </div>
                    <div className="relative overflow-hidden group cursor-pointer">
                      <div className="absolute inset-0 rounded-3xl transform group-hover:scale-105 transition-transform duration-300" style={{ backgroundColor: '#1e40af' }}></div>
                      <div className="relative bg-white rounded-3xl p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 border-4" style={{ borderColor: '#1e40af' }}>
                        <div className="text-5xl font-black mb-3" style={{ color: '#1e40af' }}>{counts.upcoming}</div>
                        <div className="text-xs font-bold uppercase tracking-widest text-black">Upcoming</div>
                        <div className="mt-4 w-16 h-1 mx-auto rounded-full" style={{ backgroundColor: '#1e40af' }}></div>
                      </div>
                    </div>
                    <div className="relative overflow-hidden group cursor-pointer">
                      <div className="absolute inset-0 rounded-3xl transform group-hover:scale-105 transition-transform duration-300 bg-gray-500"></div>
                      <div className="relative bg-white rounded-3xl p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 border-4 border-gray-300">
                        <div className="text-5xl font-black text-gray-600 mb-3">{counts.completed}</div>
                        <div className="text-xs font-bold uppercase tracking-widest text-gray-500">Completed</div>
                        <div className="mt-4 w-16 h-1 bg-gray-500 mx-auto rounded-full"></div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* Black & Green Filter Buttons */}
          <div className="mb-12">
            <label className="block text-2xl font-black mb-6 text-black">
              <svg className="w-6 h-6 inline mr-2" style={{ color: '#00802b' }} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd"/>
              </svg>
              Filter Elections
            </label>
            <div className="flex flex-wrap gap-4">
              {[
                { value: 'all', label: 'All Elections', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
                { value: 'active', label: 'Active', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                { value: 'upcoming', label: 'Upcoming', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
                { value: 'completed', label: 'Completed', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' }
              ].map(({ value, label, icon }) => (
                <button
                  key={value}
                  onClick={() => setStatusFilter(value)}
                  style={{
                    backgroundColor: statusFilter === value 
                      ? (value === 'active' ? '#00802b' : value === 'upcoming' ? '#1e40af' : '#000000')
                      : '#ffffff',
                    borderColor: statusFilter === value 
                      ? (value === 'active' ? '#00802b' : value === 'upcoming' ? '#1e40af' : '#000000')
                      : '#000000',
                    color: statusFilter === value ? '#ffffff' : '#000000'
                  }}
                  className="px-8 py-4 rounded-2xl text-base font-bold transition-all duration-300 transform hover:scale-110 hover:shadow-2xl border-3 flex items-center gap-3 shadow-lg hover:bg-gray-50"
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5" style={{ 
                    color: statusFilter === value 
                      ? '#ffffff' 
                      : (value === 'active' ? '#00802b' : value === 'upcoming' ? '#1e40af' : '#000000') 
                  }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={icon} />
                  </svg>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {filteredElections.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl shadow-2xl border-4 border-[#00802b]">
                <div className="w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center bg-[#00802b]">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <p className="text-2xl font-bold mb-2 text-black">
                {elections.length === 0 
                  ? "No elections available at the moment." 
                  : `No ${statusFilter === 'all' ? '' : statusFilter} elections found.`
                }
              </p>
            </div>
          ) : (
            filteredElections.map((election, i) => (
                <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10 hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 border-4 border-[#00802b]" key={i}>
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 md:gap-4 mb-6 sm:mb-8">
                    <div className="flex-1 min-w-0">
                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-2 text-black break-words">
                        {election.electionTitle}
                      </h2>
                      <div className="w-24 h-1.5 rounded-full bg-[#00802b]"></div>
                    </div>
                    <span
                      className={`self-start md:self-auto px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-widest shadow-xl text-white border-2 flex items-center gap-2 whitespace-nowrap ${
                        election.status === 'active' ? 'bg-[#00802b] border-[#00802b]' :
                        election.status === 'upcoming' ? 'bg-[#1e40af] border-[#1e40af]' :
                        'bg-gray-600 border-gray-400'
                      }`}
                    >
                      <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
                      {election.status}
                    </span>
                  </div>
                
                  <div className="bg-gray-50 rounded-2xl p-6 mb-8 border-l-4 border-[#00802b]">
                    <p className="text-lg leading-relaxed font-medium text-black">
                      {election.electionDescription || election.description}
                    </p>
                  </div>

                  {election.candidates && Array.isArray(election.candidates) && (
                    <div className="mb-8">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 rounded-2xl bg-[#00802b]">
                          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                          </svg>
                        </div>
                        <h3 className="text-2xl font-black text-black">
                          Choose Your Candidate
                        </h3>
                      </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {election.candidates.map((candidate, candidateIndex) => {
                        console.log('Candidate data:', candidate); // Debug log
                        return (
                          <div 
                            key={candidateIndex}
                            className={`flex items-center p-5 rounded-2xl border transition-all duration-300 ${
                              selectedCandidates[election._id]?.index === candidateIndex
                                ? 'bg-[#00802b]/10 border-[#00802b] border-[3px] shadow-2xl transform scale-105'
                                : 'border-black border-2 bg-white hover:shadow-xl hover:border-[#00802b]'
                            } ${election.status === 'active' ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                            onClick={() => election.status === 'active' && handleCandidateSelect(election._id, candidateIndex, candidate)}
                          >
                          {(candidate.image || candidate.candidateImage) ? (
                            <>
                              <img 
                                src={candidate.image || candidate.candidateImage} 
                                alt={candidate.candidatesName}
                                className="h-12 w-12 rounded-full object-cover mr-3"
                                onError={(e) => {
                                  console.log('Image load error for:', candidate.candidatesName, 'URL:', e.target.src);
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                                <div className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-black text-xl mr-4 shadow-lg bg-[#00802b]" style={{ display: 'none' }}>
                                  {candidate.candidatesName.charAt(0)}
                                </div>
                              </>
                            ) : (
                              <div className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-black text-xl mr-4 shadow-lg bg-[#00802b]">
                                {candidate.candidatesName.charAt(0)}
                              </div>
                            )}
                            <div className="flex-1">
                              <h4 className="font-bold text-xl mb-1 text-black">{candidate.candidatesName}</h4>
                              <p className="text-sm font-semibold text-[#00802b]">{candidate.politicalParty}</p>
                            </div>
                            {selectedCandidates[election._id]?.index === candidateIndex && (
                              <div className="p-2 rounded-xl bg-[#00802b]">
                                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                  <div className="flex flex-row gap-6 mb-8">
                    <div className="rounded-2xl px-6 py-4 flex-1 border-3 bg-[#00802b]/5 border-[#00802b]">
                      <span className="text-sm font-black uppercase tracking-wider block mb-2 flex items-center gap-2 text-black">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        Start Date
                      </span>
                      <span className="font-bold text-lg text-[#00802b]">{new Date(election.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    
                    <div className="rounded-2xl px-6 py-4 flex-1 border-3 bg-[#00802b]/5 border-[#00802b]">
                      <span className="text-sm font-black uppercase tracking-wider block mb-2 flex items-center gap-2 text-black">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        End Date
                      </span>
                      <span className="font-bold text-lg text-[#00802b]">{new Date(election.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6 pt-6 border-t-4 border-[#00802b]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#00802b]">
                        <svg className="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <span className="font-bold text-base">
                        <span className="text-black">Created by: </span>
                        <span className="text-[#00802b]">{election.createdBy}</span>
                      </span>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full md:w-auto">
                      <button
                        className={`w-full sm:w-auto justify-center font-black py-3 px-4 sm:py-3.5 sm:px-6 rounded-2xl transition-all duration-300 flex items-center gap-2 sm:gap-3 shadow-2xl transform hover:scale-105 text-sm sm:text-base border-2 ${
                          isVoteEnabled(election)
                            ? 'bg-[#00802b] text-white border-white/20 hover:shadow-3xl'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300'
                        }`}
                        onClick={() => isVoteEnabled(election) && handleVote(election)}
                        disabled={!isVoteEnabled(election)}
                      >
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {election.status === 'active' 
                          ? (selectedCandidates[election._id] ? 'Cast Your Vote' : 'Select Candidate')
                          : election.status === 'upcoming' 
                            ? 'Not Started' 
                            : 'Voting Ended'
                        }
                      </button>

                      <button
                        className="w-full sm:w-auto justify-center bg-black font-black py-3 px-4 sm:py-3.5 sm:px-6 rounded-2xl transition-all duration-300 flex items-center gap-2 sm:gap-3 text-white shadow-2xl transform hover:scale-105 hover:shadow-3xl text-sm sm:text-base border-2 border-[#00802b]"
                        onClick={() => navigate(`/results/${election._id}`)}
                      >
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        View Results
                      </button>
                    </div>
                  </div>
                </div>
            ))
          )}
        </div>
        </div>
      </div>
    </>
  );
};

export default Home;
