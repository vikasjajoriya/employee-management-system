import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; 
import { X } from 'lucide-react';

const ApplyLeaveModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({ type: 'Sick Leave', date: '', reason: '' });

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const inputClass = "w-full border border-slate-300 dark:border-slate-600 rounded-lg p-2 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all";

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ type: 'Sick Leave', date: '', reason: '' });
    onClose();
  };

  const today = new Date().toISOString().split('T')[0];

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose} 
        aria-hidden="true"
      ></div>
      <div className="relative bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-6 border border-slate-100 dark:border-slate-700 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-xl text-primary dark:text-secondary">
            Apply for Leave
          </h3>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X size={20}/>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Leave Type</label>
            <select 
              className={inputClass}
              value={formData.type}
              onChange={e => setFormData({...formData, type: e.target.value})}
            >
              <option>Sick Leave</option>
              <option>Casual Leave</option>
              <option>Emergency Leave</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Date</label>
            <input 
              type="date" 
              required
              min={today}
              className={inputClass}
              value={formData.date}
              onChange={e => setFormData({...formData, date: e.target.value})}
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Reason</label>
            <textarea 
              className={`${inputClass} h-24 resize-none`}
              placeholder="Why do you need leave?"
              value={formData.reason}
              onChange={e => setFormData({...formData, reason: e.target.value})}
              required
            ></textarea>
          </div>

          <div className="flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-1 bg-primary text-white py-2 rounded-lg font-bold hover:bg-opacity-90 shadow-md transition-all active:scale-95"
            >
              Submit Request
            </button>
          </div>

        </form>
      </div>
    </div>,
    document.body
  );
};

export default ApplyLeaveModal;
