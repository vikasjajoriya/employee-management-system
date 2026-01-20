import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import { Search, Mail, Phone, MapPin, Briefcase, Users } from 'lucide-react';

const TeamPage = () => {
  const [members, setMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const data = await api.getUsers();
        // console.log("data",data);
        setMembers(data);
      } catch (error) {
        alert("Error",error.message)
        console.error("Failed to fetch team", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTeam();
  }, []);


  const filteredMembers = useMemo(() => 
    members.filter(member =>
      member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.department?.toLowerCase().includes(searchTerm.toLowerCase())
    ), 
    [members, searchTerm]
  );

  // console.log("filteredMembers",filteredMembers);
  
  const getInitials = (name) => {
    if (!name) return 'NA';
    return name.split(' ').map(n => n[0] || '').join('').substring(0, 2).toUpperCase();
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-primary text-white border border-primary';
      case 'team_lead':
        return 'bg-secondary text-primary border border-secondary';
      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600';
    }
  };

  return (
    <div className="fade-in">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-lg font-bold text-primary dark:text-secondary flex items-center gap-2">
            <Users size={26} /> Team Directory
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-md">
            Meet your colleagues and manage the team.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-3 text-primary" size={18} />
          <input
            type="text"
            placeholder="Search by name, role or department..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-slate-800 shadow-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center p-12 text-primary font-medium">Loading team data...</div>
      ) : filteredMembers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.map((member) => (
            <div key={member.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">

              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center text-primary font-bold text-xl shadow-sm border-2 border-white dark:border-slate-700">
                  {getInitials(member.name)}
                </div>
                <span className={`px-3 py-1 rounded-full text-xs border capitalize shadow-sm ${getRoleBadge(member.role)}`}>
                  {member.role?.replace('_', ' ')}
                </span>
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white text-lg group-hover:text-primary transition-colors">
                {member.name || "Unknown"}
              </h3>
              <p className="text-primary dark:text-secondary text-sm font-medium mb-4">
                {member.department ? `${member.department} Dept.` : 'N/A'}
              </p>

              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Mail size={16} className="text-primary" />
                  <span className="truncate">{member.email || "N/A"}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Briefcase size={16} className="text-primary" />
                  <span>ID: EMP-{String(member.id).padStart(3, '0')}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <MapPin size={16} className="text-primary" />
                  <span>{member.office || "Office HQ"}</span>
                </div>
              </div>

              <button className="w-full mt-6 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white hover:border-primary transition-all duration-300">
                View Profile
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500 dark:text-slate-400">No team members found matching "{searchTerm}"</p>
        </div>
      )}

    </div>
  );
};

export default TeamPage;
