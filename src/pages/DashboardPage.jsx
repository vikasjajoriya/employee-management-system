import React, { useEffect, useState } from 'react';
import AdminView from '../components/Dashboard/AdminView';
import LeadView from '../components/Dashboard/LeadView';
import EmployeeView from '../components/Dashboard/EmployeeView';
import { useAuth } from '../context/AuthContext';
import { Clock } from 'lucide-react';
import { api } from '../services/api';

const DashboardPage = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
// console.log("attendance",attendance);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [attData, usersData] = await Promise.all([
          api.getAttendance(),
          api.getUsers()
        ]);

        setUsers(usersData);

        // Role-based filtering
        let filtered;
        if (user.role === 'admin') {
          filtered = attData;
        } else if (user.role === 'team_lead') {
          filtered = attData.filter(
            a => a.teamId === user.teamId || a.userId === user.id
          );
        } else {
          filtered = attData.filter(a => a.userId === user.id);
        }

        // console.log("filtered",filtered);

        // Map userName into attendance
        const mapped = filtered.map(a => ({
          ...a,
          userName: usersData.find(u => u.id === a.userId)?.name || 'Unknown'
        }));

        setAttendance(mapped);
      } catch (err) {
        console.error('Failed to fetch data:', err);
        setError('Unable to load attendance records. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (!user) return null;

  return (
    <div className="fade-in space-y-6">
      {user.role === 'admin' && <AdminView />}
      {user.role === 'team_lead' && <LeadView />}
      {user.role === 'employee' && <EmployeeView user={user} />}

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow border">
        <h3 className="font-bold text-primary mb-4 flex items-center gap-2">
          <Clock size={18} /> Attendance Logs
        </h3>

        {loading ? (
          <p className="text-slate-500 dark:text-slate-400">Loading attendance...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : attendance.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400">No attendance records found.</p>
        ) : (
          <table className="w-full text-sm text-left text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-bold text-slate-500 dark:text-slate-400">
                <th className="p-2">Employee</th>
                <th className="p-2">Date</th>
                <th className="p-2">Clock In</th>
                <th className="p-2">Clock Out</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {attendance.map(a => (
                <tr
                  key={a.id}
                  className={`hover:bg-slate-50 dark:hover:bg-slate-700/50 ${
                    a.date === today ? 'bg-primary/10' : ''
                  }`}
                >
                  <td className="p-2 font-bold text-slate-800 dark:text-white">
                    {user.role === 'employee' ? 'Me' : a.userName}
                  </td> 
                  <td className="p-2">{a.date}</td>
                  <td className="p-2">{a.inTime || '-'}</td>
                  <td className="p-2">{a.outTime || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
