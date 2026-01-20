import React, { useState, useEffect } from 'react';
import ApplyLeaveModal from '../components/Leaves/ApplyLeaveModal';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Plus, Check, X, Clock } from 'lucide-react';

const LeavesPage = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('my_leaves');
  const [loading, setLoading] = useState(true);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const allLeaves = await api.getLeaves();
      if (activeTab === 'my_leaves') {
        setLeaves(allLeaves.filter(l => l.userId === user.id).reverse());
      } else {
        setLeaves(allLeaves.filter(l => l.userId !== user.id && l.status === 'Pending').reverse());
      }
    } catch (error) {
      console.error("Error fetching leaves:", error);
      alert("Error",error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [activeTab, user]);

  const handleApplyLeave = async (formData) => {
    const newLeave = {
      userId: user.id,
      userName: user.name,
      ...formData,
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0]
    };

    // console.log("formData",formData);
    

    // console.log("newLeave",newLeave);
  
    try {
      await api.createLeave(newLeave);
      fetchLeaves();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to apply leave:", error);
      alert("Error",error.message);
    }
  };

  const handleAction = async (id, status) => {
    const backup = [...leaves];
    setLeaves(prev => prev.filter(l => l.id !== id));
    try {
      await api.updateLeave(id, status);
    } catch (error) {
      console.error("Failed to update leave:", error);
      setLeaves(backup);
      alert("Error",error.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'Rejected': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-6 md:mb-8">
        <div>
          <h1 className="text-lg font-bold text-primary dark:text-secondary">Leave Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Manage your leaves and approvals</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold hover:bg-opacity-90 shadow-md transition-all active:scale-95"
        >
          <Plus size={18} /> Apply Leave
        </button>
      </div>
      {(user.role === 'admin' || user.role === 'team_lead') && (
        <div className="flex gap-4 mb-6 border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('my_leaves')}
            className={`pb-2 px-1 font-medium text-sm transition-colors relative ${activeTab === 'my_leaves'
              ? 'text-primary border-b-2 border-primary font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
          >
            My History
          </button>
          <button
            onClick={() => setActiveTab('team_requests')}
            className={`pb-2 px-1 font-medium text-sm transition-colors relative ${activeTab === 'team_requests'
              ? 'text-primary border-b-2 border-primary font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
          >
            Team Requests
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 text-xs uppercase font-bold text-slate-500 dark:text-slate-400">
            <tr>
              <th className="p-4">Type</th>
              <th className="p-4">Date</th>
              <th className="p-4">Reason</th>
              {activeTab === 'team_requests' && <th className="p-4">Employee</th>}
              <th className="p-4">Status</th>
              {activeTab === 'team_requests' && <th className="p-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {loading ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <Clock size={32} className="opacity-20 animate-spin" />
                    <p>Loading leaves...</p>
                  </div>
                </td>
              </tr>
            ) : leaves.length > 0 ? (
              leaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                  <td className="p-4 font-bold text-slate-800 dark:text-white">{leave.type}</td>
                  <td className="p-4">{formatDate(leave.date)}</td>
                  <td className="p-4 text-slate-500 dark:text-slate-400 truncate max-w-xs">{leave.reason || 'Personal work'}</td>
                  {activeTab === 'team_requests' && (
                    <td className="p-4 font-bold text-primary dark:text-secondary">{leave.userName}</td>
                  )}
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusColor(leave.status)}`}>
                      {leave.status}
                    </span>
                  </td>
                  {activeTab === 'team_requests' && (
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleAction(leave.id, 'Approved')}
                        disabled={leave.userId === user.id}
                        className="p-1.5 bg-secondary text-primary rounded hover:bg-yellow-200 transition shadow-sm"
                        title="Approve"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => handleAction(leave.id, 'Rejected')}
                        disabled={leave.userId === user.id}
                        className="p-1.5 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded hover:bg-red-200 transition shadow-sm"
                        title="Reject"
                      >
                        <X size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-400 dark:text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <Clock size={32} className="opacity-20" />
                    <p>No leave records found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <ApplyLeaveModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleApplyLeave}
        />
      )}
    </div>
  );
};

export default LeavesPage;
