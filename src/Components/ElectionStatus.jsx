import React, { useState } from 'react';

const ElectionStatus = ({ elections, onEdit, onDelete, currentDate }) => {
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Helper function to determine election status
    const getElectionStatus = (startDate, endDate) => {
        const now = new Date(currentDate); // Using "2025-09-09 15:51:29"
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start > now) return 'upcoming';
        if (end < now) return 'completed';
        return 'active';
    };
    
    // Debug log to see what's coming in
    console.log("Elections from props:", elections);
    
    // This is where filteredElections comes from - we compute it from the elections prop
    const filteredElections = elections
        .filter(election => {
            // Filter by status
            if (filterStatus !== 'all') {
                const status = getElectionStatus(election.startDate, election.endDate);
                if (status !== filterStatus) return false;
            }
            
            // Filter by search term
            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                // Support both original and transformed field names
                const title = (election.electionTitle || election.title || '').toLowerCase();
                const description = (election.electionDescription || election.description || '').toLowerCase();
                return title.includes(term) || description.includes(term);
            }
            
            return true;
        })
        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    
    return (
        <div className="mt-8">
            {/* Filter Controls */}
            <div className="mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex gap-4">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="all">All Elections</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
                
                <div className="flex-1 max-w-md">
                    <input
                        type="text"
                        placeholder="Search elections..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-blue-600">Total Elections</h3>
                    <p className="text-2xl font-bold text-blue-800">{elections.length}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-green-600">Active</h3>
                    <p className="text-2xl font-bold text-green-800">
                        {elections.filter(e => getElectionStatus(e.startDate, e.endDate) === 'active').length}
                    </p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-yellow-600">Upcoming</h3>
                    <p className="text-2xl font-bold text-yellow-800">
                        {elections.filter(e => getElectionStatus(e.startDate, e.endDate) === 'upcoming').length}
                    </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-gray-600">Completed</h3>
                    <p className="text-2xl font-bold text-gray-800">
                        {elections.filter(e => getElectionStatus(e.startDate, e.endDate) === 'completed').length}
                    </p>
                </div>
            </div>
            
            {/* Elections List */}
            <div className="space-y-6">
                {elections.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">No elections created yet.</p>
                    </div>
                ) : filteredElections.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">No elections match your filter criteria.</p>
                    </div>
                ) : (
                    filteredElections.map(election => {
                        const status = getElectionStatus(election.startDate, election.endDate);
                        const statusColors = {
                            upcoming: 'bg-yellow-100 text-yellow-800',
                            active: 'bg-green-100 text-green-800',
                            completed: 'bg-gray-100 text-gray-800'
                        };

                        return (
                            <div key={election._id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{election.electionTitle}</h3>
                                        <p className="text-gray-600 mb-3">{election.electionDescription}</p>
                                        
                                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                            <span>Start: {new Date(election.startDate).toLocaleDateString()}</span>
                                            <span>End: {new Date(election.endDate).toLocaleDateString()}</span>
                                            <span>Candidates: {election.candidates?.length || 0}</span>
                                            {election.createdBy && <span>Created by: {election.createdBy}</span>}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
                                            {status.charAt(0).toUpperCase() + status.slice(1)}
                                        </span>
                                    </div>
                                </div>

                                {/* Candidates List */}
                                {election.candidates && election.candidates.length > 0 && (
                                    <div className="mb-4">
                                        <h4 className="text-sm font-medium text-gray-700 mb-2">Candidates:</h4>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                            {election.candidates.map((candidate, index) => {
                                                const candidateName = candidate.candidatesName || candidate.name || 'Unknown';
                                                const candidateParty = candidate.politicalParty || candidate.party || 'Unknown';
                                                const candidateImage = candidate.candidateImage || candidate.image || '';
                                                
                                                return (
                                                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-3 flex flex-col items-center shadow-sm hover:shadow-md transition-shadow">
                                                        <div className="h-16 w-16 rounded-full overflow-hidden mb-2 bg-gray-100">
                                                            {candidateImage ? (
                                                                <img 
                                                                    src={candidateImage} 
                                                                    alt={candidateName} 
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="h-full w-full flex items-center justify-center bg-blue-50">
                                                                    <svg className="h-8 w-8 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                                                    </svg>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="text-center">
                                                            <h5 className="font-medium text-gray-900 text-sm">{candidateName}</h5>
                                                            <p className="text-xs text-gray-600">{candidateParty}</p>
                                                            {status === 'completed' && candidate.votes !== undefined && (
                                                                <span className="inline-block mt-1 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                                                                    {candidate.votes} votes
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200">
                                    {onEdit && (
                                        <button
                                            onClick={() => onEdit(election)}
                                            disabled={status === 'active' || status === 'completed'}
                                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                                                status === 'upcoming' 
                                                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            }`}
                                        >
                                            Edit
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            onClick={() => onDelete(election._id)}
                                            disabled={status === 'active'}
                                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                                                status !== 'active' 
                                                    ? 'bg-red-600 text-white hover:bg-red-700' 
                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            }`}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default ElectionStatus;