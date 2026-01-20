import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Download, Wallet, TrendingUp, TrendingDown, IndianRupee, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SalaryPage = () => {
  const { user } = useAuth();
  // console.log("user",user);
  
  const [salary, setSalary] = useState(null);
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    const fetchSalary = async () => {
      try {
        setLoading(true); 
        const data = await api.getSalary();
        const mySalary = data.find(s => s.userId === user.id);
        setSalary(mySalary);
      } catch (error) {
        // 2. Alert on error
        console.error("Salary fetch error:", error);
        alert("Error",error.message);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
        fetchSalary();
    }
  }, [user.id]);

  if (loading) {
    return <div className="flex items-center justify-center h-64">
           <Loader className="animate-spin text-primary" size={100}/>
        </div>;
  }

  if (!salary) {
    return <div className="text-center p-12 text-slate-500">No salary slip found for this user.</div>;
  }

  const totalEarnings = salary.basic + salary.hra + salary.specialAllowance;
  const totalDeductions = salary.pf + salary.tds;
  const netPay = totalEarnings - totalDeductions;

  return (
    <div className="fade-in">
      <div className="mb-8">
        <h1 className="text-lg font-bold text-primary dark:text-secondary mb-2 flex items-center gap-2">
          <Wallet size={26} /> My Salary & Payslips
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-md">
          View your breakdown and download monthly statements.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-primary p-6 text-white flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-secondary">Payslip: {salary.month}</h2>
            <p className="text-white/80 text-sm">ID: {salary.id}</p>
          </div>
          <button
            className="flex items-center gap-2 bg-secondary text-primary font-bold px-4 py-2 rounded-lg shadow-md hover:bg-white hover:scale-105 transition-all active:scale-95"
            onClick={() => window.print()}
          >
            <Download size={18} /> <span className="hidden sm:inline">Download PDF</span>
          </button>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-emerald-500" /> Earnings
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition">
                  <span>Basic Salary</span>
                  <span className="font-bold">₹{salary.basic}</span>
                </div>
                <div className="flex justify-between text-sm p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition">
                  <span>HRA</span>
                  <span className="font-bold">₹{salary.hra}</span>
                </div>
                <div className="flex justify-between text-sm p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition">
                  <span>Special Allowance</span>
                  <span className="font-bold">₹{salary.specialAllowance}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <TrendingDown size={16} className="text-red-500" /> Deductions
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition">
                  <span>PF Deduction</span>
                  <span className="font-bold text-red-500">- ₹{salary.pf}</span>
                </div>
                <div className="flex justify-between text-sm p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded transition">
                  <span>Tax (TDS)</span>
                  <span className="font-bold text-red-500">- ₹{salary.tds}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-2 sm:mb-0">
              <div className="p-3 bg-secondary rounded-full text-primary">
                <IndianRupee size={24} />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total Net Payable</p>
                <p className="text-xs text-slate-400">Disbursed on {salary.disbursedOn}</p>
              </div>
            </div>
            <span className="font-bold text-3xl text-primary dark:text-secondary">₹{netPay}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalaryPage;