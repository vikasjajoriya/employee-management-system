import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Calendar,
  Users,
  LogOut,
  Wallet,
  FileText,
  Sun,
  Moon,
  X,
  Clock
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleLinkClick = () => {
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const getLinkClass = ({ isActive }) =>
    `flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer mb-2 font-medium ${isActive
      ? "bg-secondary text-primary shadow-md translate-x-1"
      : "text-slate-300 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className={`
        fixed left-0 top-0 z-50 h-screen w-64 bg-primary text-white p-4 flex flex-col justify-between border-r border-white/10 transition-transform duration-300 ease-in-out shadow-2xl
        ${isOpen ? 'translate-x-0 overflow-y-scroll' : '-translate-x-full '} 
        md:translate-x-0
    `}>
      <div>
        <div className="flex items-center justify-between mb-10 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center font-bold text-primary text-xl shadow-lg">
              E
            </div>
            <span className="text-xl font-bold tracking-wide text-secondary">EMS Corp</span>
          </div>

          <button onClick={onClose} className="md:hidden text-slate-300 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <nav>
          <NavLink to="/dashboard" className={getLinkClass}>
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboard</span>
          </NavLink>

          {(user?.role === 'admin' || user?.role === 'team_lead') && (
            <NavLink to="/team" className={getLinkClass}>
              <Users size={20} />
              <span>My Team</span>
            </NavLink>
          )}

          <NavLink to="/leaves" className={getLinkClass}>
            <FileText size={20} />
            <span>Leave Requests</span>
          </NavLink>

          <NavLink to="/calendar" className={getLinkClass}>
            <Calendar size={20} />
            <span>Holidays</span>
          </NavLink>

          {user?.role === 'employee' && (
            <NavLink to="/salary" className={getLinkClass}>
              <Wallet size={20} />
              <span>My Salary</span>
            </NavLink>
          )}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-4 space-y-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 text-slate-300 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors text-sm font-medium"
        >
          <LogOut size={20} /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;