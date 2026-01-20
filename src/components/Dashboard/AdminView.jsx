import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Users, DollarSign, FileText, Clock, UserX, Briefcase, ChevronRight, AlertCircle, PartyPopper } from "lucide-react";

const AdminView = () => {
  const [stats, setStats] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [users, setUsers] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, attendanceData, usersData, leavesData] = await Promise.all([
          api.getStats(),
          api.getAttendance(),
          api.getUsers(),
          api.getLeaves()
        ]);
        // console.log("checking API reponse",statsData,attendanceData,usersData,leavesData);
        
        setStats(statsData);
        setAttendance(attendanceData || []);
        setUsers(usersData || []);
        setLeaves(leavesData || []);
      } catch (error) {
        console.error("Error", error);
        alert("Error", error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);


  const today = new Date().toISOString().split("T")[0];
  const todayAttendance = attendance?.filter(a => a.date === today) || [];
  const presentCount = todayAttendance.length;
  const presentUserIds = todayAttendance.map(a => a.userId);

  const totalUsers = users?.length || 0;
  const absentUsers = users?.filter(u => !presentUserIds.includes(u.id) && u.role !== "admin") || [];

  const deptCounts = users?.reduce((acc, u) => {
    acc[u.department] = (acc[u.department] || 0) + 1;
    return acc;
  }, {}) || {};

  const recentLeaves = leaves?.slice(-5).reverse() || [];
  const salary = stats?.totalSalaryDisbursed ? (stats.totalSalaryDisbursed / 100000).toFixed(2) : "0.00";

  const getInitials = (name) => name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>)}
        <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl lg:col-span-2"></div>
        <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl lg:col-span-2"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        <div className="bg-gradient-to-br from-primary to-slate-900 text-white p-6 rounded-xl shadow-lg relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
          <Clock size={100} className="absolute -right-6 -top-6 opacity-10 group-hover:opacity-20 transition-opacity" />
          <div className="relative z-10">
            <p className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-2">Today's Attendance</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-bold">{presentCount}</h3>
              <span className="text-lg opacity-70">/ {totalUsers > 0 ? totalUsers - 1 : 0}</span>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs font-medium bg-white/10 w-fit px-2 py-1 rounded">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span> Live Status
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Employees</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{totalUsers}</h3>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-lg">
              <Users size={24} />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-400 flex items-center gap-1">
            <Briefcase size={12}/> Across all departments
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Pending Leaves</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats?.pendingLeaves || 0}</h3>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-900/30 text-amber-600 rounded-lg">
              <FileText size={24} />
            </div>
          </div>
          <p className="mt-4 text-xs text-amber-600 font-medium">Requires attention</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Payroll Cost</p>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-1">₹{salary}L</h3>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-lg">
              <DollarSign size={24} />
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-400">Total disbursed this month</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h4 className="font-bold text-slate-800 dark:text-white mb-6">Department Stats</h4>
          <div className="space-y-5">
            {Object.keys(deptCounts).length > 0 ? (
              Object.entries(deptCounts).map(([dept, count]) => {
                const percentage = totalUsers > 0 ? (count / totalUsers) * 100 : 0;
                return (
                  <div key={dept}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">{dept}</span>
                      <span className="text-slate-800 dark:text-white font-bold">{count}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
               <p className="text-sm text-slate-400 italic">No department data available.</p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h4 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <UserX size={18} className="text-red-500" /> Absent Today
          </h4>
          
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {absentUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-900/30">
                <span className="text-2xl mb-2"><PartyPopper color="green"/></span>
                <p className="text-sm font-bold text-green-700 dark:text-green-400">Full Attendance!</p>
                <p className="text-xs text-green-600 dark:text-green-500">Everyone is present today.</p>
              </div>
            ) : (
              absentUsers.map(u => (
                <div key={u.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-600">
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center text-xs font-bold">
                    {getInitials(u.name)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.department}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 lg:col-span-1">
          <div className="flex justify-between items-center mb-6">
             <h4 className="font-bold text-slate-800 dark:text-white">Recent Requests</h4>
             <button className="text-xs text-primary font-bold hover:underline">View All</button>
          </div>

          <div className="space-y-1">
            {recentLeaves.length === 0 ? (
               <div className="text-center py-10 text-slate-400 text-sm">No recent leave requests</div>
            ) : (
              recentLeaves.map(l => (
                <div key={l.id} className="group flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs text-slate-500 font-bold">
                       {getInitials(l.userName)}
                     </div>
                     <div>
                       <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-primary transition-colors">{l.userName}</p>
                       <p className="text-xs text-slate-400">{l.type || 'Leave'}</p>
                     </div>
                  </div>
                  
                  <span className={`
                    text-xs px-2 py-1 rounded-full font-bold border
                    ${l.status === "Pending" ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/30" : ""}
                    ${l.status === "Approved" ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/30" : ""}
                    ${l.status === "Rejected" ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-900/30" : ""}
                  `}>
                    {l.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminView;