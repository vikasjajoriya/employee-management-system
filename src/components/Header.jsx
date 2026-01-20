import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Moon, Sun, Menu } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Header = ({ onMenuToggle }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 md:px-8 py-4 flex items-center justify-between shadow-sm transition-colors duration-300">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="p-2 mr-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden transition-colors"
        >
          <Menu size={24} />
        </button>

        <div>
          <h1 className="text-xl font-bold text-primary dark:text-secondary truncate max-w-[200px] md:max-w-none">
            Welcome, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 hidden sm:block">
            {user?.department} Department
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={theme === 'dark'}
            onChange={toggleTheme}
          />

          <div className="w-12 h-[1.8rem] rounded-full bg-gray-200 peer-checked:bg-[#383838] relative shadow-sm overflow-hidden transition-colors duration-500 peer-focus:ring-1 peer-focus:ring-primary">
            <span className={`absolute left-1 top-1/2 flex items-center justify-center transform transition-all duration-700 ${theme !== 'dark' ? "-translate-y-1/2 rotate-0 opacity-100" : "translate-y-full rotate-90 opacity-0"}`}>
              <Moon color="black" size={16} />
            </span>
            <span className={`absolute right-1 top-1/2 flex items-center justify-center transform transition-all duration-700 ${theme === 'dark' ? "-translate-y-1/2 rotate-0 opacity-100" : "-translate-y-full rotate-90 opacity-0"}`}>
              <Sun color="#FEFACD" size={16} />
            </span>

          </div>
        </label>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-white shadow-md border-2 border-secondary">
            {user?.name?.charAt(0)}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-bold text-primary dark:text-white truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate capitalize">
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>

    </header>
  );
};

export default Header;