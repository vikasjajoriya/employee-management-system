import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Clock, Wallet, CalendarCheck, CheckCircle, AlertCircle, Briefcase, ArrowRight } from "lucide-react";

const TOTAL_SICK = 10;
const TOTAL_CASUAL = 10;

const EmployeeView = ({ user }) => {
  const [attendance, setAttendance] = useState([]);
  const [salary, setSalary] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(true); 

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attData, salData, leaveData] = await Promise.all([
          api.getAttendance(),
          api.getSalary(),
          api.getLeaves()
        ]);

        const userAttendance = attData?.filter(a => a.userId === user.id) || [];
        setAttendance(userAttendance);
        const todayData = userAttendance.find(a => a.date === today);
        setTodayRecord(todayData || null);

        const mySalary = salData?.find(s => s.userId === user.id);
        setSalary(mySalary || null);

        const myLeaves = leaveData?.filter(l => l.userId === user.id) || [];
        setLeaves(myLeaves);

      } catch (error) {
        console.error("Error fetching employee data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user.id, today]);

  const approvedLeaves = leaves.filter(l => l.status === "Approved");
  const sickUsed = approvedLeaves.filter(l => l.type === "Sick").length;
  const casualUsed = approvedLeaves.filter(l => l.type === "Casual").length;
  const sickRemaining = TOTAL_SICK - sickUsed;
  const casualRemaining = TOTAL_CASUAL - casualUsed;
  const recentLeaves = [...leaves].slice(-3).reverse();

  const handlePunchIn = async () => {
    try {
      const res = await api.punchIn(user.id);
      setTodayRecord(res);
    } catch (err) { alert("Error", err.message);}
  };

  const handlePunchOut = async () => {
    try {
      const res = await api.punchOut(todayRecord.id);
      setTodayRecord(res);
    } catch (err) { alert("Error", err.message);}
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-48 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all flex flex-col items-center justify-center text-center">
        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-full mb-4">
            <Clock size={32} className="text-primary" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Today's Attendance</h3>
        <p className="text-sm text-slate-400 mb-6">{new Date().toDateString()}</p>

        {!todayRecord ? (
          <button 
            onClick={handlePunchIn} 
            className="w-full max-w-xs px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-blue-500/20"
          >
            <Clock size={20}/> Punch In
          </button>
        ) : !todayRecord.outTime ? (
          <div className="w-full flex flex-col items-center">
              <div className="mb-4 text-xs font-mono bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded">
                  In: {todayRecord?.inTime}
              </div>
              <button 
                onClick={handlePunchOut} 
                className="w-full max-w-xs px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-red-500/20"
              >
                <Clock size={20}/> Punch Out
              </button>
          </div>
        ) : (
          <div className="flex flex-col items-center animate-in zoom-in">
             <CheckCircle size={48} className="text-green-500 mb-2"/>
             <p className="text-green-600 font-bold text-lg">Shift Completed</p>
             <p className="text-xs text-slate-400">See you tomorrow!</p>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all">
        <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                <Briefcase size={20} className="text-orange-500"/> Leave Balance
            </h3>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Available</span>
        </div>
        
        <div className="space-y-6">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600 dark:text-slate-300 font-medium">Sick Leave</span>
              <span className="font-bold text-slate-800 dark:text-white">{sickRemaining} <span className="text-slate-400 text-xs">/ {TOTAL_SICK}</span></span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
              <div 
                className="bg-orange-400 h-2.5 rounded-full transition-all duration-500" 
                style={{ width: `${(sickRemaining / TOTAL_SICK) * 100}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600 dark:text-slate-300 font-medium">Casual Leave</span>
              <span className="font-bold text-slate-800 dark:text-white">{casualRemaining} <span className="text-slate-400 text-xs">/ {TOTAL_CASUAL}</span></span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5">
              <div 
                className="bg-blue-500 h-2.5 rounded-full transition-all duration-500" 
                style={{ width: `${(casualRemaining / TOTAL_CASUAL) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all">
         <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg text-emerald-600">
                <Wallet size={24}/> 
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Salary Summary</h3>
         </div>

         {salary ? (
            <div className="space-y-3">
                <div className="flex justify-between items-end border-b border-slate-100 dark:border-slate-700 pb-3 mb-3">
                    <div>
                        <p className="text-xs text-slate-500 uppercase">Current Month</p>
                        <p className="font-bold text-slate-800 dark:text-white">{salary.month}</p>
                    </div>
                    <p className="text-2xl font-bold text-emerald-600">₹{salary.finalSalary}</p>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-slate-50 dark:bg-slate-700/50 p-2 rounded">
                        <span className="block text-slate-400">Present</span>
                        <span className="font-bold text-slate-700 dark:text-slate-200">{salary.presentDays}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-700/50 p-2 rounded">
                        <span className="block text-slate-400">Leaves</span>
                        <span className="font-bold text-slate-700 dark:text-slate-200">{salary.leaveDays}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-700/50 p-2 rounded">
                        <span className="block text-slate-400">Absent</span>
                        <span className="font-bold text-slate-700 dark:text-slate-200">{salary.absentDays}</span>
                    </div>
                </div>
            </div>
         ) : (
            <div className="h-24 flex items-center justify-center text-slate-400 text-sm bg-slate-50 dark:bg-slate-700/30 rounded-lg">
                No salary data available.
            </div>
         )}
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all">
        <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                <CalendarCheck size={20} className="text-indigo-500"/> Recent Leaves
            </h3>
        </div>

        <div className="space-y-3">
            {recentLeaves.length > 0 ? (
                recentLeaves.map(l => (
                <div key={l.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border border-transparent hover:border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs text-slate-500">
                             {l.type[0]}
                        </div>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{l.type}</span>
                    </div>
                    <span className={`
                        text-xs px-2 py-1 rounded-full font-bold border
                        ${l.status === "Approved" ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/30" : ""}
                        ${l.status === "Pending" ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/30" : ""}
                        ${l.status === "Rejected" ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-900/30" : ""}
                    `}>
                    {l.status}
                    </span>
                </div>
                ))
            ) : (
                <div className="text-center py-6 text-slate-400 text-sm">No recent leaves.</div>
            )}
        </div>
      </div>

    </div>
  );
};

export default EmployeeView;