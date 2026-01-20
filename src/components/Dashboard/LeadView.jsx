import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Check, X, Clock, Calendar, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LeadView = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  const fetchData = async () => {
    setLoading(true);
    try {
      const [leaveData, attData, usersData] = await Promise.all([
        api.getLeaves(),
        api.getAttendance(),
        api.getUsers(),
      ]);

      const pendingLeaves = leaveData?.filter(l => l.status === 'Pending') || [];
      setLeaves(pendingLeaves.map(l => ({
        ...l,
        userName: usersData?.find(u => u.id === l.userId)?.name || 'Unknown'
      })));

      const leadAttendance = attData?.filter(a => a.userId === user.id) || [];
      setAttendance(leadAttendance);

      const todayData = leadAttendance.find(a => a.date === today);
      setTodayRecord(todayData || null);

    } catch (error) {
      console.error('Error', error);
      alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePunchIn = async () => {
    try {
      const res = await api.punchIn(user.id);
      setTodayRecord(res);
      setAttendance(prev => [...prev, res]);
    } catch (err) { alert("Error", err.message); }
  };

  const handlePunchOut = async () => {
    try {
      const res = await api.punchOut(todayRecord.id);
      setTodayRecord(res);
      setAttendance(prev => prev.map(a => (a.id === res.id ? res : a)));
    } catch (err) { alert("Error", err.message); }
  };

  const handleAction = async (id, status) => {
    const backup = leaves;
    setLeaves(prev => prev.filter(l => l.id !== id));
    try {
      await api.updateLeave(id, status);
    } catch (err) {
      console.error('eror:', err);
      alert("Error", err.message);
      setLeaves(backup); 
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between min-h-[200px]">
         <Clock className="absolute left-[-20px] bottom-[-20px] text-white opacity-5 w-64 h-64" />

         <div className="relative z-10 mb-6 md:mb-0 text-center md:text-left">
            <h2 className="text-2xl font-bold mb-1">Team Lead Dashboard</h2>
            <p className="text-slate-400 text-sm">{new Date().toDateString()}</p>
         </div>
         
         <div className="relative z-10 w-full md:w-auto flex justify-center">
            {!todayRecord ? (
                <button 
                    onClick={handlePunchIn} 
                    className="group flex items-center gap-3 bg-green-500 hover:bg-green-400 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-green-500/20 active:scale-95 w-full md:w-auto justify-center"
                >
                    <Clock size={24} className="group-hover:rotate-12 transition-transform"/> 
                    Punch In
                </button>
            ) : !todayRecord.outTime ? (
                <div className="flex flex-col items-center gap-2">
                    <button 
                        onClick={handlePunchOut} 
                        className="group flex items-center gap-3 bg-red-500 hover:bg-red-400 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-red-500/20 active:scale-95 w-full md:w-auto justify-center"
                    >
                        <Clock size={24} className="group-hover:rotate-12 transition-transform"/> 
                        Punch Out
                    </button>
                    <span className="text-xs font-mono bg-white/10 px-3 py-1 rounded">
                         In: {new Date(`${today}T${todayRecord.inTime}`).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                </div>
            ) : (
                <div className="flex items-center gap-3 bg-white/10 px-6 py-4 rounded-xl border border-white/20">
                    <CheckCircle className="text-green-400" size={24} />
                    <div>
                        <p className="font-bold text-lg">Shift Completed</p>
                        <p className="text-xs text-slate-400">See you tomorrow!</p>
                    </div>
                </div>
            )}
         </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20">
            <div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                  <FileText className="text-primary" size={20} /> Pending Approvals
                </h3>
                <p className="text-slate-500 text-xs mt-1">Review leave requests from your team</p>
            </div>
            {leaves.length > 0 && (
                <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold border border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-900/50 animate-pulse">
                  {leaves.length} Waiting
                </span>
            )}
        </div>

        <div className="p-6">
          {leaves.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {leaves.map(leave => (
                 <div
                   key={leave.id}
                   className="flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 hover:shadow-md transition-shadow relative group"
                 >
                   <div className="absolute left-0 top-4 bottom-4 w-1 bg-primary rounded-r"></div>

                   <div className="pl-3 mb-4">
                      <div className="flex justify-between items-start">
                         <div>
                            <p className="font-bold text-slate-800 dark:text-white text-lg">{leave.userName}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wide mt-1">
                                {leave.type} Request
                            </p>
                         </div>
                         <div className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                             <Calendar size={12}/>
                             {formatDate(leave.date)}
                         </div>
                      </div>
                      
                      {leave.reason && (
                          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-700/50 p-2 rounded border border-slate-100 dark:border-slate-600">
                             "{leave.reason}"
                          </p>
                      )}
                   </div>

                   <div className="mt-auto flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                      <button
                        onClick={() => handleAction(leave.id, 'Approved')}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:hover:bg-emerald-900/40 font-bold text-sm transition-colors"
                      >
                        <Check size={16} /> Approve
                      </button>

                      <button
                        onClick={() => handleAction(leave.id, 'Rejected')}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 font-bold text-sm transition-colors"
                      >
                        <X size={16} /> Reject
                      </button>
                   </div>
                 </div>
               ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                 <CheckCircle size={32} className="text-slate-300 dark:text-slate-500" />
              </div>
              <h4 className="text-slate-500 dark:text-slate-400 font-medium text-lg">All Caught Up!</h4>
              <p className="text-slate-400 text-sm">No pending leave requests at the moment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeadView;