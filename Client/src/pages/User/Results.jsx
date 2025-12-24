import axios from '../../axios' // Using configured axios instance
import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import io from 'socket.io-client'
import Chart from '../../Components/Chart'
import { jwtDecode } from "jwt-decode";

const Results = () => {
    const { electionId } = useParams()
    const navigate = useNavigate()
    const [candidates, setCandidates] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [listData, setListData] = useState([]) // [{ electionId, title, candidates }]
    const [electionDetails, setElectionDetails] = useState(null)
    const [username, setUsername] = useState("")
    const [userPicture, setUserPicture] = useState('')
    const [totalVotes, setTotalVotes] = useState(0)

    const handleSignOut = () => {
        localStorage.removeItem('auth_token');
        navigate('/signin');
    };

    useEffect(() => {
        // Get user details
        try {
            const userDetails = localStorage.getItem("auth_token");
            if (userDetails) {
                const response = jwtDecode(userDetails);
                setUsername(response.name);
                setUserPicture(response.picture)
            }
        } catch (error) {
            console.log(error);
        }
    }, []);

    useEffect(() => {
        // If no electionId, show list of active elections and their results
        if (!electionId) {
            const fetchActiveElectionsWithResults = async () => {
                try {
                    // Get all elections
                    // const res = await axios.get('http://localhost:8888/election')
                    const res = await axios.get('/election')
                    const elections = res.data?.elections || []
                    const now = new Date()
                    const actives = elections.filter(e => {
                        const start = new Date(e.startDate)
                        const end = new Date(e.endDate)
                        return now >= start && now <= end
                    })
                    // Fetch results for each active election
                    const results = await Promise.all(actives.map(async (e) => {
                        try {
                            // const r = await axios.get(`http://localhost:8888/results/${e._id}`)
                            const r = await axios.get(`/results/${e._id}`)
                            return { 
                                electionId: e._id, 
                                title: e.electionTitle, 
                                description: e.electionDescription,
                                candidates: r.data?.candidates || [],
                                totalVotes: r.data?.summary?.totalVotes || 0,
                                status: r.data?.election?.status || 'active'
                            }
                        } catch (err) {
                            console.error('Failed to fetch results for', e._id, err)
                            return { 
                                electionId: e._id, 
                                title: e.electionTitle, 
                                description: e.electionDescription,
                                candidates: [],
                                totalVotes: 0,
                                status: 'active'
                            }
                        }
                    }))
                    setListData(results)
                    setLoading(false)
                } catch (err) {
                    console.error('Error loading elections', err)
                    setError('Failed to load active elections')
                    setLoading(false)
                }
            }
            fetchActiveElectionsWithResults()
            return
        }
        // Create socket connection
        const socket = io('http://localhost:8888')
        
        // Initial fetch of results
        const fetchResults = async () => {
            try {
                // const response = await axios.get(`http://localhost:8888/results/${electionId}`)
                const response = await axios.get(`/results/${electionId}`)
                console.log('API Response:', response.data)
                setCandidates(response.data.candidates)
                setElectionDetails(response.data.election)
                setTotalVotes(response.data.summary?.totalVotes || 0)
                setLoading(false)
            } catch (error) {
                console.error('Error fetching results:', error)
                setError('Failed to load election results')
                setLoading(false)
            }
        }

        // Socket event listeners
        socket.emit('joinElection', electionId)
        
        socket.on('voteUpdate', (updatedCandidates) => {
            console.log('Socket update received:', updatedCandidates)
            setCandidates(updatedCandidates)
            // Recalculate total votes
            const newTotal = updatedCandidates.reduce((sum, candidate) => sum + (candidate.votes || 0), 0)
            setTotalVotes(newTotal)
        })

        // Fetch initial data
        fetchResults()

        // Cleanup function
        return () => {
            socket.off('voteUpdate')
            socket.disconnect()
        }
    }, [electionId])

    const getElectionStatus = (election) => {
        const now = new Date();
        const startDate = new Date(election.startDate);
        const endDate = new Date(election.endDate);

        if (now < startDate) return 'upcoming';
        if (now >= startDate && now <= endDate) return 'active';
        return 'completed';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="bg-white rounded-3xl shadow-2xl p-12 text-center border-4" style={{ borderColor: '#00802b' }}>
                    <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center animate-pulse" style={{ backgroundColor: '#00802b' }}>
                        <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                    <div className="text-2xl font-black text-black mb-2">Loading Results...</div>
                    <div className="text-gray-600">Fetching live election data</div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="bg-white rounded-3xl shadow-2xl p-12 text-center border-4 border-red-400">
                    <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500 flex items-center justify-center">
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="text-2xl font-black text-red-600 mb-2">Error Loading Results</div>
                    <div className="text-gray-600 mb-6">{error}</div>
                    <button
                        onClick={() => navigate('/home')}
                        className="px-8 py-3 rounded-2xl font-bold text-white shadow-xl transition-all duration-300 transform hover:scale-105"
                        style={{ backgroundColor: '#00802b' }}
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        )
    }

    // List mode: show all active elections and their results
    if (!electionId) {
        return (
            <>
                {/* Header */}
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
                                        <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                                    </svg>
                                </div>
                                <div>
                                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight mb-1">Live Election Results</h1>
                                    <p className="text-gray-300 text-xs sm:text-sm md:text-base font-semibold flex items-center gap-2">
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: '#00802b' }} fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"/>
                                        </svg>
                                        <span className="hidden sm:inline">{username ? `Welcome ${username} - ` : ''}</span>Real-time updates
                                    </p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2 sm:gap-4">
                                {userPicture && (
                                    <div className="relative group hidden sm:block">
                                        <div className="absolute inset-0 rounded-full blur-lg opacity-75 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: '#00802b' }}></div>
                                        <div className="absolute inset-0 animate-pulse rounded-full" style={{ backgroundColor: 'rgba(0, 128, 43, 0.3)' }}></div>
                                        <img 
                                            src={userPicture} 
                                            alt="User profile" 
                                            className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-4 border-white shadow-2xl transform group-hover:scale-110 transition-transform duration-300"
                                        />
                                    </div>
                                )}
                                <button
                                    onClick={() => navigate('/home')}
                                    className="px-3 py-2 sm:px-6 sm:py-3 rounded-2xl bg-white text-black font-bold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border-2 text-xs sm:text-base"
                                    style={{ borderColor: '#00802b' }}
                                >
                                    <span className="hidden sm:inline">Back to Home</span>
                                    <span className="sm:hidden">Home</span>
                                </button>
                                <button 
                                    onClick={handleSignOut}
                                    className="px-3 py-2 sm:px-6 sm:py-3 rounded-2xl font-bold text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center gap-2 text-xs sm:text-base"
                                    style={{ backgroundColor: '#00802b' }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    <span className="hidden sm:inline">Sign Out</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="min-h-screen bg-gray-50 overflow-x-hidden">
                    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
                        {listData.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-3xl shadow-2xl border-4" style={{ borderColor: '#00802b' }}>
                                <div className="w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center" style={{ backgroundColor: '#00802b' }}>
                                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <p className="text-3xl font-black text-black mb-2">No Active Elections</p>
                                <p className="text-gray-600 text-lg">Check back later for live results when elections are running.</p>
                            </div>
                        ) : (
                            <div className="space-y-8 sm:space-y-10">
                                {listData.map((item) => (
                                    <div key={item.electionId} className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10 hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 border-4" style={{ borderColor: '#00802b' }}>
                                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-6 mb-6 sm:mb-8">
                                            <div className="flex-1">
                                                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 text-black break-words">{item.title}</h2>
                                                <div className="w-24 h-2 rounded-full mb-4" style={{ backgroundColor: '#00802b' }}></div>
                                                {item.description && (
                                                    <p className="text-gray-600 text-lg mb-4">{item.description}</p>
                                                )}
                                                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-4 h-4 rounded-full animate-pulse" style={{ backgroundColor: '#00802b' }}></div>
                                                        <span className="text-sm font-bold uppercase tracking-wider" style={{ color: '#00802b' }}>LIVE RESULTS</span>
                                                    </div>
                                                    <div className="bg-gray-100 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl">
                                                        <span className="text-sm font-bold text-gray-600">Total Votes: </span>
                                                        <span className="text-lg font-black" style={{ color: '#00802b' }}>{item.totalVotes}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => navigate(`/results/${item.electionId}`)}
                                                className="self-stretch md:self-auto px-4 py-2 sm:px-6 sm:py-3 rounded-2xl font-black text-white text-sm sm:text-base shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border-2 border-white/20 flex items-center justify-center gap-2"
                                                style={{ backgroundColor: '#00802b' }}
                                            >
                                                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                                View Details
                                            </button>
                                        </div>
                                        
                                        <div className="bg-gray-50 rounded-2xl p-4 sm:p-6 border-l-4 overflow-x-hidden" style={{ borderColor: '#00802b' }}>
                                            <Chart candidates={item.candidates} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </>
        )
    }

    // Individual election results view
    const status = electionDetails ? getElectionStatus(electionDetails) : 'active';
    const statusColors = {
        active: '#00802b',
        upcoming: '#1e40af',
        completed: '#6b7280'
    };

    return (
        <>
            {/* Header */}
            <div className="bg-black shadow-2xl relative overflow-hidden border-b-4" style={{ borderColor: '#00802b' }}>
                {/* Decorative pattern overlay */}
                <div className="absolute inset-0 opacity-5">
                    <div className="absolute top-0 left-0 w-40 h-40 rounded-full -translate-x-20 -translate-y-20" style={{ backgroundColor: '#00802b' }}></div>
                    <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full translate-x-30 translate-y-30" style={{ backgroundColor: '#00802b' }}></div>
                </div>
                
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center lg:justify-between gap-4">
                        <div className="flex items-center gap-3 sm:gap-5 w-full lg:w-auto">
                            <div className="bg-white rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xl transform hover:scale-110 transition-transform duration-300" style={{ boxShadow: '0 0 30px rgba(0, 128, 43, 0.3)' }}>
                                <svg className="w-6 h-6 sm:w-10 sm:h-10" style={{ color: '#00802b' }} fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-white tracking-tight mb-1">
                                    {electionDetails?.electionTitle || 'Election Results'}
                                </h1>
                                <p className="text-gray-300 text-xs sm:text-sm md:text-base font-semibold flex items-center gap-2">
                                    <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full animate-pulse" style={{ backgroundColor: statusColors[status] }}></div>
                                    <span className="hidden sm:inline">{username ? `Welcome ${username} - ` : ''}</span>{status === 'active' ? 'Live Results' : status === 'upcoming' ? 'Not Started' : 'Final Results'}
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 mt-3 lg:mt-0 w-full lg:w-auto">
                            <span
                                className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-widest shadow-xl text-white border-2 flex items-center gap-2`}
                                style={{ 
                                    backgroundColor: statusColors[status],
                                    borderColor: statusColors[status]
                                }}
                            >
                                <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
                                {status}
                            </span>
                            {userPicture && (
                                <div className="relative group">
                                    <div className="absolute inset-0 rounded-full blur-lg opacity-75 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: '#00802b' }}></div>
                                    <div className="absolute inset-0 animate-pulse rounded-full" style={{ backgroundColor: 'rgba(0, 128, 43, 0.3)' }}></div>
                                        <img 
                                            src={userPicture} 
                                            alt="User profile" 
                                            className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-4 border-white shadow-2xl transform group-hover:scale-110 transition-transform duration-300"
                                        />
                                </div>
                            )}
                            <button
                                onClick={() => navigate('/home')}
                                className="px-4 py-2 sm:px-6 sm:py-3 rounded-2xl bg-white text-black font-bold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border-2 text-xs sm:text-sm md:text-base"
                                style={{ borderColor: '#00802b' }}
                            >
                                Back to Home
                            </button>
                            <button 
                                onClick={handleSignOut}
                                className="px-4 py-2 sm:px-6 sm:py-3 rounded-2xl font-bold text-white shadow- xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center gap-2 text-xs sm:text-sm md:text-base"
                                style={{ backgroundColor: '#00802b' }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="min-h-screen bg-gray-50 overflow-x-hidden">
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
                    {/* Election Description */}
                    {electionDetails?.electionDescription && (
                        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-10 border-l-8" style={{ borderColor: '#00802b' }}>
                            <p className="text-lg leading-relaxed font-medium text-gray-700">
                                {electionDetails.electionDescription}
                            </p>
                        </div>
                    )}

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-10">
                        <div className="bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 border-4" style={{ borderColor: '#00802b' }}>
                            <div className="text-3xl sm:text-5xl font-black mb-3" style={{ color: '#00802b' }}>{totalVotes}</div>
                            <div className="text-xs sm:text-sm font-bold uppercase tracking-widest text-black">Total Votes Cast</div>
                            <div className="mt-3 sm:mt-4 w-12 sm:w-16 h-1 mx-auto rounded-full" style={{ backgroundColor: '#00802b' }}></div>
                        </div>
                        <div className="bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 border-4 border-black">
                            <div className="text-3xl sm:text-5xl font-black mb-3 text-black">{candidates.length}</div>
                            <div className="text-xs sm:text-sm font-bold uppercase tracking-widest" style={{ color: '#00802b' }}>Total Candidates</div>
                            <div className="mt-3 sm:mt-4 w-12 sm:w-16 h-1 mx-auto rounded-full bg-black"></div>
                        </div>
                        <div className="bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 border-4" style={{ borderColor: statusColors[status] }}>
                            <div className="text-3xl sm:text-5xl font-black mb-3" style={{ color: statusColors[status] }}>
                                {candidates.length > 0 ? Math.max(...candidates.map(c => c.percentage || 0)).toFixed(1) : 0}%
                            </div>
                            <div className="text-xs sm:text-sm font-bold uppercase tracking-widest text-black">Leading Percentage</div>
                            <div className="mt-3 sm:mt-4 w-12 sm:w-16 h-1 mx-auto rounded-full" style={{ backgroundColor: statusColors[status] }}></div>
                        </div>
                    </div>
                
                    {candidates.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl shadow-2xl border-4" style={{ borderColor: '#00802b' }}>
                            <div className="w-24 h-24 mx-auto mb-6 rounded-3xl flex items-center justify-center" style={{ backgroundColor: '#00802b' }}>
                                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <p className="text-3xl font-black text-black mb-2">No Results Available</p>
                            <p className="text-gray-600 text-lg">Results will appear here as votes are cast.</p>
                        </div>
                    ) : (
                        <>
                            {/* Chart Section */}
                            <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-10 mb-10 border-4 overflow-x-hidden" style={{ borderColor: '#00802b' }}>
                                <div className="flex items-center gap-3 mb-6 sm:mb-8">
                                    <div className="p-3 sm:p-4 rounded-2xl" style={{ backgroundColor: '#00802b' }}>
                                        <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"/>
                                            <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-xl sm:text-3xl font-black text-black">Vote Distribution</h3>
                                        <p className="text-sm sm:text-base text-gray-600 font-medium">Real-time visualization of election results</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-3 sm:p-6 border-l-4 overflow-x-hidden" style={{ borderColor: '#00802b' }}>
                                    <div className="w-full max-w-full">
                                        <Chart candidates={candidates}/>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Detailed Results */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="p-4 rounded-2xl" style={{ backgroundColor: '#00802b' }}>
                                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-3xl font-black text-black">Candidate Rankings</h3>
                                        <p className="text-gray-600 font-medium">Detailed breakdown by candidate performance</p>
                                    </div>
                                </div>
                                
                                {candidates
                                    .sort((a, b) => (b.votes || 0) - (a.votes || 0))
                                    .map((candidate, index) => {
                                        const isLeading = index === 0 && (candidate.votes || 0) > 0;
                                        const borderColor = isLeading ? '#00802b' : '#000000';
                                        const accentColor = isLeading ? '#00802b' : '#6b7280';
                                        
                                        return (
                                            <div key={index} className="bg-white rounded-3xl shadow-2xl p-8 hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300 border-4 relative overflow-hidden" style={{ borderColor }}>
                                                {isLeading && (
                                                    <div className="absolute top-0 right-0 px-6 py-2 rounded-bl-2xl text-white font-black text-sm" style={{ backgroundColor: '#00802b' }}>
                                                        <div className="flex items-center gap-2">
                                                            LEADING
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-6">
                                                    <div className="flex items-center gap-3 sm:gap-4">
                                                        <div className="flex items-center gap-3 sm:gap-4">
                                                            <div className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black" style={{ color: accentColor }}>
                                                                #{index + 1}
                                                            </div>
                                                            {candidate.candidateImage ? (
                                                                <img 
                                                                    src={candidate.candidateImage} 
                                                                    alt={candidate.candidatesName}
                                                                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shadow-lg border-4 border-white"
                                                                />
                                                            ) : (
                                                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-white font-black text-2xl sm:text-3xl shadow-lg" style={{ backgroundColor: accentColor }}>
                                                                    {candidate.candidatesName?.charAt(0)}
                                                                </div>
                                                            )}
                                                        </div>
                                                        
                                                        <div className="w-full max-w-md">
                                                            <h4 className="text-xl sm:text-2xl md:text-3xl font-black mb-1 sm:mb-2 text-black break-words">{candidate.candidatesName}</h4>
                                                            <p className="text-sm sm:text-base md:text-lg font-bold mb-2 sm:mb-3" style={{ color: accentColor }}>{candidate.politicalParty}</p>
                                                            
                                                            {/* Progress Bar */}
                                                            <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3 mb-1 sm:mb-2">
                                                                <div 
                                                                    className="h-2 sm:h-3 rounded-full transition-all duration-1000 ease-out" 
                                                                    style={{ 
                                                                        width: `${candidate.percentage || 0}%`,
                                                                        backgroundColor: accentColor
                                                                    }}
                                                                ></div>
                                                            </div>
                                                            <p className="text-xs sm:text-sm font-bold text-gray-600">
                                                                {candidate.percentage || 0}% of total votes
                                                            </p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="text-right mt-4 lg:mt-0 min-w-[80px]">
                                                        <div className="text-3xl sm:text-4xl md:text-5xl font-black mb-1 sm:mb-2" style={{ color: accentColor }}>
                                                            {candidate.votes || 0}
                                                        </div>
                                                        <div className="text-sm font-bold uppercase tracking-widest text-gray-600">
                                                            VOTES
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    )
}

export default Results