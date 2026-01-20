import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Calendar as CalIcon, MapPin, Loader } from 'lucide-react';
import { api } from '../services/api';

const CalendarPage = () => {
  const [date, setDate] = useState(new Date());
  const [holidays, setHolidays] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const data = await api.getHolidays();
        setHolidays(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch holidays", error);
        alert("Error",error.message)
      } finally {
        setIsLoading(false);
      }
    };

    fetchHolidays();
  }, []);

  const formatDate = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getHoliday = (d) => holidays.find(h => h.date === formatDate(d));

  const tileClassName = ({ date: d, view }) => {
    if (view === 'month') {
      const holiday = getHoliday(d);
      if (holiday) {
        return 'holiday-tile font-bold text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400 rounded-full';
      }
      if (formatDate(d) === formatDate(new Date())) {
        return 'today-tile font-bold bg-primary/10 dark:bg-primary/30 text-primary rounded-full';
      }
    }
    return null;
  };

  const selectedHoliday = getHoliday(date);

  const upcomingHolidays = holidays
    .filter(h => new Date(h.date) >= new Date())
    .sort((a,b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  return (
    <div className="fade-in">
 
      <h1 className="text-lg font-bold text-primary dark:text-secondary mb-6 flex items-center gap-2">
        <CalIcon size={26} /> Company Calendar 2026
      </h1>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
           <Loader className="animate-spin text-primary" size={100}/>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <Calendar 
              onChange={setDate} 
              value={date} 
              tileClassName={tileClassName}
              tileContent={({ date: d, view }) => {
                const holiday = getHoliday(d);
                return holiday ? <span className="sr-only">{holiday.title || holiday.name} Holiday</span> : null;
              }}
            />
          </div>
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              <h3 className="text-slate-500 dark:text-slate-400 font-medium text-sm mb-1">Selected Date</h3>
              <p className="text-2xl font-bold text-slate-800 dark:text-white mb-4">{date.toDateString()}</p>

              {selectedHoliday ? (
                <div className="bg-secondary/30 border-l-4 border-primary p-4 rounded-r-lg">
                  <p className="text-primary font-bold text-lg">{selectedHoliday.title || selectedHoliday.name}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-bold px-2 py-1 bg-white rounded text-slate-600 border border-slate-200">
                      {selectedHoliday.type}
                    </span>
                    <span className="text-xs text-slate-600 flex items-center gap-1">
                      <MapPin size={12}/> All Offices
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg text-slate-500 text-sm">
                  No holiday listed for this date.
                  <br/>
                  <span className="text-xs opacity-70">Regular working day.</span>
                </div>
              )}
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-primary dark:text-secondary mb-4">Next Holidays</h3>
              <div className="space-y-3">
                {upcomingHolidays.length > 0 ? (
                    upcomingHolidays.map((h, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors cursor-pointer">
                        <div className="text-center bg-primary/10 text-primary w-12 py-1 rounded font-bold text-xs">
                        {h.date.split('-')[2]}<br/>
                        {new Date(h.date).toLocaleString('default', { month: 'short' })}
                        </div>
                        <div>
                        <p className="font-bold text-sm text-slate-700 dark:text-slate-200">{h.title || h.name}</p>
                        <p className="text-xs text-slate-500">{h.type}</p>
                        </div>
                    </div>
                    ))
                ) : (
                    <p className="text-sm text-slate-400">No upcoming holidays found.</p>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;