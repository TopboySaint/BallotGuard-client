import React, { useState } from 'react'
import ElectionStatus from '../../Components/ElectionStatus'
import axios from '../../axios' // Using configured axios instance
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { isTokenExpired, getTokenExpiration } from '../../utils/tokenUtils'

const AdminDashboard = () => {
    const navigate = useNavigate()
    const [sessionWarning, setSessionWarning] = useState(false)
    
    // const [electionDisplay, setElectionDisplay] = useState('')
    const [electionTitle, setElectionTitle] = useState('')
    const [electionDescription, setElectionDescription] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [elections, setElections] = useState([]) // To store all the elections.
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [activeSection, setActiveSection] = useState('dashboard')

    const [addForm, setAddForm] = useState(false)
    // Create candidates state with a truly unique initial ID
    const initialCandidateId = Date.now() + Math.floor(Math.random() * 1000);
    const [candidates, setCandidates] = useState([
      { id: initialCandidateId, name: '', party: '', image: '' }
    ])
    const [editingElectionId, setEditingElectionId] = useState(null)
    
    // const url = 'http://localhost:8888/election'
    const url = '/election'

    // Check token validity on mount and periodically
    useEffect(() => {
        const checkTokenValidity = () => {
            const token = localStorage.getItem('adminToken');
            if (!token || isTokenExpired(token)) {
                localStorage.removeItem('adminToken');
                navigate('/admin');
                return false;
            }
            
            // Check if token expires in less than 30 minutes
            const expiration = getTokenExpiration(token);
            if (expiration) {
                const timeUntilExpiry = expiration.getTime() - Date.now();
                const minutesUntilExpiry = Math.floor(timeUntilExpiry / 60000);
                
                if (minutesUntilExpiry <= 30 && minutesUntilExpiry > 0) {
                    setSessionWarning(true);
                } else {
                    setSessionWarning(false);
                }
            }
            
            return true;
        };

        // Check immediately
        if (!checkTokenValidity()) return;

        // Check every minute
        const interval = setInterval(checkTokenValidity, 60000);

        return () => clearInterval(interval);
    }, [navigate]);

    useEffect(() => {
        fetchElections()
    }, [])

    const fetchElections = () =>{
      console.log('Fetching elections from:', url);
      const token = localStorage.getItem('adminToken');
      axios.get(url, { 
        timeout: 10000,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
      .then((response)=>{
        console.log('Server response:', response);
        if (response.data.success){
          setElections(response.data.elections)
        } else{
          setElectionDescription(response.data || [])
        }
      })
      .catch((error) => {
        console.error('Error fetching elections:', error);
        if (error.code === 'ERR_NETWORK') {
          console.error('Server connection failed. Make sure the backend server is running on port 8888');
          alert('Cannot connect to the server. Please make sure the backend server is running.');
        }
        setElections([])
      });
    }
    

    const addNewCandidate = () => {
      // Generate a truly unique ID with timestamp + random number
      const uniqueId = Date.now() + Math.floor(Math.random() * 1000);
      
      const newCandidate = { 
        id: uniqueId, 
        name: '', 
        party: '',
        image: '' 
      };
      
      // Use functional form to ensure we're working with the latest state
      setCandidates(prevCandidates => [...prevCandidates, newCandidate]);
      
      console.log("Added new candidate with ID:", uniqueId);
    }
    
    const updateCandidate = (id, field, value) => {
      console.log(`Updating candidate ${id}, field: ${field}, value: ${value}`);
      
      // Use the functional form of setState to ensure we're working with the latest state
      setCandidates(prevCandidates => {
        return prevCandidates.map(candidate => {
          // Only update the matching candidate
          if (candidate.id === id) {
            console.log(`Found candidate to update:`, candidate);
            return {...candidate, [field]: value};
          }
          return candidate;
        });
      });
    }
    
    const handleImageUpload = async (id, event) => {
      const file = event.target.files[0];
      if (!file) return;
      
      // Validate file is an image
      if (!file.type.match('image.*')) {
        alert('Please select an image file');
        return;
      }
      
      // Create form data for upload
      const formData = new FormData();
      formData.append('candidateImage', file);
      
      try {
        // Show loading indicator
        updateCandidate(id, 'imageLoading', true);
        
        // Upload image to server
        const token = localStorage.getItem('adminToken');
        // const response = await axios.post('http://localhost:8888/election/upload-candidate-image', formData, {
        const response = await axios.post('/election/upload-candidate-image', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...(token && { Authorization: `Bearer ${token}` })
          }
        });
        
        // Update candidate with image path
        if (response.data.success) {
          updateCandidate(id, 'image', `http://localhost:8888${response.data.imagePath}`);
        } else {
          alert('Failed to upload image');
        }
      } catch (error) {
        console.error('Image upload error:', error);
        alert('Error uploading image');
      } finally {
        // Hide loading indicator
        updateCandidate(id, 'imageLoading', false);
      }
    }
    
    const removeCandidate = (id) => {
      if (candidates.length > 1) {
        console.log(`Removing candidate with ID: ${id}`);
        
        // Use functional form to ensure we're working with latest state
        setCandidates(prevCandidates => {
          const remaining = prevCandidates.filter(candidate => candidate.id !== id);
          console.log("Remaining candidates:", remaining);
          return remaining;
        });
      } else {
        console.log("Cannot remove the last candidate");
        alert("At least one candidate is required");
      }
    }

    const createOrUpdateElection = ()=>{
      //  Create a new election object with valid dates for the backend 
        const newElection ={
          electionTitle: electionTitle,
          electionDescription: electionDescription,
          startDate, // Convert to ISO string for consistent format
          endDate,     // Convert to ISO string for consistent format
          candidates: candidates.map((candidate) => ({
            candidatesName: candidate.name,
            politicalParty: candidate.party,
            candidateImage: candidate.image || '',
          })),
          createdBy: 'Muizz-Salis' // Using the current user login
        };

        // validate if the fields have been filled
        if (!electionTitle || !electionDescription || !startDate || !endDate){
            alert('Please fill all required inputs')
            return;
        }

        if (candidates.some(candidate =>!candidate.name || !candidate.party)){
            alert('Please fill all candidate')
            return;
        }
        
        // Parse dates and validate they're in correct order
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        // Check if dates are valid
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            alert('Invalid date format');
            return;
        }
        
        // Check if end date is after start date
        if (start >= end) {
            alert('End Date must be after Start Date');
            return;
        }

        if (editingElectionId){
          const token = localStorage.getItem('adminToken');
          axios.put(`${url}/${editingElectionId}`, newElection, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          })
          .then((response)=>{
            console.log(response.data);
            setElections(prev =>
              prev.map((oldElection)=> {
                return (oldElection._id || oldElection.id) === editingElectionId 
                  ? response.data.updatedElection 
                  : oldElection;
              })
            );
            setAddForm(false);
            setEditingElectionId(null);
          })
        } else {
          // Make API request with valid data
        const token = localStorage.getItem('adminToken');
        axios.post(url, newElection, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        .then((response) => {
          console.log('Election created successfully:', response.data);
          if (response.status === 201) {
            setAddForm(false);
            // Add the server-returned election to the list (with proper ID)
            fetchElections(); // Refresh the list from server
            
            // Show a success message
            alert('Election created successfully!');
            
            // Reset form
            setElectionTitle('');
            setElectionDescription('');
            setStartDate('');
            setEndDate('');
            setCandidates([{ id: Date.now(), name: '', party: '', image: '' }]);
          }
        })
        .catch((error) => {
          console.error('Error creating election:', error);
          alert(error.response?.data?.message || 'Failed to create election');
        });
        }
        
        
    }

    // Handler for editing an election
    const handleEditElection = (election) => {
      console.log("Editing election:", election);
      
      // Pre-fill the form with election data - use either original or transformed field names
      setElectionTitle(election.electionTitle || election.title || '');
      setElectionDescription(election.electionDescription || election.description || '');
      setStartDate(election.startDate || '');
      setEndDate(election.endDate || '');
      
      // Map candidates to the format expected by the form
      if (election.candidates && election.candidates.length > 0) {
        // Ensure each candidate gets a unique ID
        const mappedCandidates = election.candidates.map((candidate, index) => {
          // Generate unique IDs for each candidate
          const uniqueId = Date.now() + index + Math.floor(Math.random() * 1000);
          
          const candidateObj = {
            id: uniqueId, // Always use a new unique ID for form state
            name: candidate.candidatesName || candidate.name || '',
            party: candidate.politicalParty || candidate.party || '',
            image: candidate.candidateImage || candidate.image || ''
          };
          
          console.log(`Mapped candidate ${index}:`, candidateObj);
          return candidateObj;
        });
        
        console.log("All mapped candidates:", mappedCandidates);
        setCandidates(mappedCandidates);
      } else {
        setCandidates([{ id: Date.now(), name: '', party: '' }]);
      }
      
      setEditingElectionId(election._id || election.id)
      setAddForm(true);
    }

    // Handler for deleting an election
    const handleDeleteElection = (electionId) => {
      if (!electionId) {
        console.error("Invalid election ID:", electionId);
        alert('Cannot delete election: Invalid ID');
        return;
      }
      
      if (window.confirm('Are you sure you want to delete this election?')){
        console.log(`Attempting to delete election with ID: ${electionId}`);
        
        const token = localStorage.getItem('adminToken');
        axios.delete(`${url}/${electionId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        .then((response)=>{
          console.log("Delete response:", response);
          if (response.status === 200){
            // First remove from local state
            setElections(prev => prev.filter(e => (e.id || e._id) !== electionId));
            alert(response.data?.message || 'Election deleted successfully');
            // Then refresh the list from server
            fetchElections();
          }
        })
        .catch(error => {
          console.error("Error deleting election:", error);
          if (error.response?.status === 400 && error.response?.data?.message?.includes("ObjectId")) {
            alert('Invalid ID format. Please try refreshing the page and try again.');
          } else {
            alert(error.response?.data?.message || 'Error deleting election. Please try again.');
          }
        });
      }
    }
    
    const handleLogout = () => {
      localStorage.removeItem('adminToken')
      navigate('/admin')
    }

    // Calculate election status client-side (same logic as User dashboard)
    const getElectionStatus = (election) => {
      const now = new Date();
      const startDate = new Date(election.startDate);
      const endDate = new Date(election.endDate);

      if (now < startDate) return 'upcoming';
      if (now >= startDate && now <= endDate) return 'active';
      return 'completed';
    };

    // Add real-time status to elections
    const electionsWithStatus = elections.map(election => ({
      ...election,
      status: getElectionStatus(election)
    }));

    // Calculate dashboard statistics using real-time status
    const activeElections = electionsWithStatus.filter(e => e.status === 'active').length
    const upcomingElections = electionsWithStatus.filter(e => e.status === 'upcoming').length
    const completedElections = electionsWithStatus.filter(e => e.status === 'completed').length
    const totalElections = electionsWithStatus.length
    
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Session Expiration Warning */}
      {sessionWarning && (
        <div className="fixed top-4 right-4 z-50 bg-yellow-500 text-white px-6 py-4 rounded-lg shadow-xl flex items-center space-x-3">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="font-bold">Session Expiring Soon</p>
            <p className="text-sm">Your session will expire in less than 30 minutes. Please save your work.</p>
          </div>
          <button onClick={() => setSessionWarning(false)} className="ml-4 hover:bg-white/20 p-1 rounded">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-[#007f2b] to-[#005a1f] text-white transition-all duration-300 ease-in-out`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h1 className={`text-2xl font-bold ${!sidebarOpen && 'hidden'}`}>E-Voting</h1>
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-white/10 transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          
          <nav className="space-y-2">
            <button 
              onClick={() => setActiveSection('dashboard')}
              className={`flex items-center space-x-3 p-3 rounded-lg transition w-full ${
                activeSection === 'dashboard' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              {sidebarOpen && <span>Dashboard</span>}
            </button>
            
            <button 
              onClick={() => setActiveSection('elections')}
              className={`flex items-center space-x-3 p-3 rounded-lg transition w-full ${
                activeSection === 'elections' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              {sidebarOpen && <span>Elections</span>}
            </button>
            
            <button 
              onClick={() => setActiveSection('voters')}
              className={`flex items-center space-x-3 p-3 rounded-lg transition w-full ${
                activeSection === 'voters' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {sidebarOpen && <span>Voters</span>}
            </button>
            
            <button 
              onClick={() => setActiveSection('results')}
              className={`flex items-center space-x-3 p-3 rounded-lg transition w-full ${
                activeSection === 'results' ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {sidebarOpen && <span>Results</span>}
            </button>
          </nav>
        </div>
        
        <div className="absolute bottom-0 w-full p-6">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/10 transition w-full"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-8 py-3 sm:py-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Admin Dashboard</h2>
              <p className="text-gray-600 text-xs sm:text-sm hidden sm:block">Welcome back! Monitor and manage elections.</p>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <button className="relative p-1.5 sm:p-2 text-gray-600 hover:bg-gray-100 rounded-full">
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="absolute top-0 right-0 h-2 w-2 bg-[#f15113] rounded-full"></span>
              </button>
              
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800">Admin User</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-[#f15113] to-[#007f2b] rounded-full flex items-center justify-center text-white font-semibold text-sm sm:text-base">
                  A
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
          {/* Debug: Current Section */}
          <div className="mb-4 p-2 bg-yellow-100 text-sm rounded">Current Section: {activeSection}</div>
          
          {/* Dashboard Section */}
          {activeSection === 'dashboard' && (
            <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-[#007f2b]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Total Elections</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{totalElections}</p>
                </div>
                <div className="w-12 h-12 bg-[#007f2b]/10 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#007f2b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-[#f15113]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Active Elections</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{activeElections}</p>
                </div>
                <div className="w-12 h-12 bg-[#f15113]/10 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#f15113]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Upcoming</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{upcomingElections}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-gray-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Completed</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{completedElections}</p>
                </div>
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="mb-6">
            <button 
              onClick={()=>setAddForm(!addForm)}
              className="bg-gradient-to-r from-[#f15113] to-[#d14510] text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition duration-200 flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>{addForm ? "Cancel" : "Create New Election"}</span>
            </button>
          </div>
    
    
      {addForm && (
        <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            {editingElectionId ? "Edit Election" : "Create New Election"}
          </h3>
          
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Election Title</label>
            <input
              type="text"
              value={electionTitle}
              onChange={(e) => setElectionTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Presidential Election 2025"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              placeholder="Brief description of the election"
              value={electionDescription}
              onChange={(e) => setElectionDescription(e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date & Time</label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date & Time</label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="block text-sm font-medium text-gray-700">Candidates</label>
              <button
                onClick={addNewCandidate}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300 text-sm"
              >
                Add Candidate
              </button>
            </div>

            <div className="space-y-4">
              {candidates.map((candidate) => (
                <div key={candidate.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-gray-200 rounded-lg">
                  <div className="col-span-full">
                    <div className="flex items-center space-x-4">
                      {/* Image preview or placeholder */}
                      <div className="h-20 w-20 rounded-full border border-gray-300 overflow-hidden flex items-center justify-center bg-gray-100">
                        {candidate.image ? (
                          <img 
                            src={candidate.image} 
                            alt={candidate.name || "Candidate"} 
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <svg className="h-12 w-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      
                      {/* Image upload */}
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Candidate Photo
                        </label>
                        <input
                          type="file"
                          onChange={(e) => handleImageUpload(candidate.id, e)}
                          accept="image/*"
                          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        {candidate.imageLoading && (
                          <p className="mt-1 text-sm text-blue-600">Uploading...</p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <input
                    type="text"
                    value={candidate.name}
                    onChange={(e) => updateCandidate(candidate.id, 'name', e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Candidate Name"
                  />
                  <input
                    type="text"
                    value={candidate.party}
                    onChange={(e) => updateCandidate(candidate.id, 'party', e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Political Party"
                  />
                  <div className="flex justify-end mt-2 col-span-full">
                    <button
                      onClick={() => removeCandidate(candidate.id)}
                      className="text-red-500 hover:text-red-700"
                      disabled={candidates.length <= 1}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <button
              onClick={() => setAddForm(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-300"
            >
              Cancel
            </button>
            <button
            onClick={createOrUpdateElection}
              className="px-6 py-2 bg-gradient-to-r from-[#f15113] to-[#007f2b] text-white rounded-lg hover:opacity-90 transition duration-300"
            >
              {editingElectionId ? "Update Election" : "Create Election"}
            </button>
          </div>
        </div>
        </div>
      )}

      {/* Elections List */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">All Elections</h3>
        <ElectionStatus
          elections={electionsWithStatus}
          onEdit={handleEditElection}
          onDelete={handleDeleteElection}
          currentDate={new Date().toISOString()}
        />
      </div>
            </>
          )}

          {/* Elections Section */}
          {activeSection === 'elections' && (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Manage Elections</h2>
                <p className="text-gray-600">Create, edit, and manage all elections</p>
              </div>

              <div className="mb-6">
                <button 
                  onClick={()=>setAddForm(!addForm)}
                  className="bg-gradient-to-r from-[#f15113] to-[#d14510] text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition duration-200 flex items-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>{addForm ? "Cancel" : "Create New Election"}</span>
                </button>
              </div>

              {addForm && (
                <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">
                    {editingElectionId ? "Edit Election" : "Create New Election"}
                  </h3>
                  
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Election Title</label>
                    <input
                      type="text"
                      value={electionTitle}
                      onChange={(e) => setElectionTitle(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Presidential Election 2025"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows="3"
                      placeholder="Brief description of the election"
                      value={electionDescription}
                      onChange={(e) => setElectionDescription(e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Start Date & Time</label>
                      <input
                        type="datetime-local"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">End Date & Time</label>
                      <input
                        type="datetime-local"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <label className="block text-sm font-medium text-gray-700">Candidates</label>
                      <button
                        onClick={addNewCandidate}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300 text-sm"
                      >
                        Add Candidate
                      </button>
                    </div>

                    <div className="space-y-4">
                      {candidates.map((candidate) => (
                        <div key={candidate.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-gray-200 rounded-lg">
                          <div className="col-span-full">
                            <div className="flex items-center space-x-4">
                              <div className="h-20 w-20 rounded-full border border-gray-300 overflow-hidden flex items-center justify-center bg-gray-100">
                                {candidate.image ? (
                                  <img 
                                    src={candidate.image} 
                                    alt={candidate.name || "Candidate"} 
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <svg className="h-12 w-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                              
                              <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Candidate Photo
                                </label>
                                <input
                                  type="file"
                                  onChange={(e) => handleImageUpload(candidate.id, e)}
                                  accept="image/*"
                                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                                {candidate.imageLoading && (
                                  <p className="mt-1 text-sm text-blue-600">Uploading...</p>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <input
                            type="text"
                            value={candidate.name}
                            onChange={(e) => updateCandidate(candidate.id, 'name', e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Candidate Name"
                          />
                          <input
                            type="text"
                            value={candidate.party}
                            onChange={(e) => updateCandidate(candidate.id, 'party', e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Political Party"
                          />
                          <div className="flex justify-end mt-2 col-span-full">
                            <button
                              onClick={() => removeCandidate(candidate.id)}
                              className="text-red-500 hover:text-red-700"
                              disabled={candidates.length <= 1}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-4 mt-6">
                    <button
                      onClick={() => setAddForm(false)}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-300"
                    >
                      Cancel
                    </button>
                    <button
                    onClick={createOrUpdateElection}
                      className="px-6 py-2 bg-gradient-to-r from-[#f15113] to-[#007f2b] text-white rounded-lg hover:opacity-90 transition duration-300"
                    >
                      {editingElectionId ? "Update Election" : "Create Election"}
                    </button>
                  </div>
                </div>
                </div>
              )}

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">All Elections</h3>
                <ElectionStatus
                  elections={electionsWithStatus}
                  onEdit={handleEditElection}
                  onDelete={handleDeleteElection}
                  currentDate={new Date().toISOString()}
                />
              </div>
            </>
          )}

          {/* Voters Section */}
          {activeSection === 'voters' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Registered Voters</h2>
              <p className="text-gray-600 mb-6">View and manage all registered voters</p>
              <div className="text-center py-12 text-gray-500">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <p className="text-lg font-medium">Voters management coming soon</p>
                <p className="text-sm">This feature will allow you to view and manage all registered voters</p>
              </div>
            </div>
          )}

          {/* Results Section */}
          {activeSection === 'results' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Election Results</h2>
              <p className="text-gray-600 mb-6">View detailed results for all completed elections</p>
              <div className="text-center py-12 text-gray-500">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="text-lg font-medium">Results dashboard coming soon</p>
                <p className="text-sm">This feature will display comprehensive election results and analytics</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard