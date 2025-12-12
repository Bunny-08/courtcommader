import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Trash2, Edit2, Plus, DollarSign, ShieldAlert, CheckSquare, XSquare } from 'lucide-react';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('resources');
  
  // Data State
  const [courts, setCourts] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [rules, setRules] = useState([]);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => {
    setCourts(db.getCourts());
    setCoaches(db.getCoaches());
    setRules(db.getRules());
  };

  const toggleRule = (id) => {
    const newRules = rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r);
    db.saveRules(newRules);
    refresh();
  };

  const toggleCourt = (id) => {
    const newCourts = courts.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c);
    db.saveCourts(newCourts);
    refresh();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('resources')}
          className={`pb-4 px-6 font-medium text-sm transition-colors ${activeTab === 'resources' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Resource Management
        </button>
        <button 
          onClick={() => setActiveTab('rules')}
          className={`pb-4 px-6 font-medium text-sm transition-colors ${activeTab === 'rules' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Pricing Logic Engine
        </button>
      </div>

      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Courts Management */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-700">Courts</h3>
              <button className="text-xs bg-white border border-gray-200 px-2 py-1 rounded hover:bg-gray-50">Add New</button>
            </div>
            <div className="divide-y divide-gray-100">
              {courts.map(c => (
                <div key={c.id} className="p-4 flex justify-between items-center">
                  <div>
                    <div className="font-bold text-gray-900">{c.name}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                      <span className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold text-gray-600">{c.sport}</span>
                      <span>{c.type}</span>
                      <span>•</span>
                      <span>₹{c.basePricePerHour}/hr</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleCourt(c.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                  >
                    {c.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Coaches Management */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-700">Coaches</h3>
              <button className="text-xs bg-white border border-gray-200 px-2 py-1 rounded hover:bg-gray-50">Add New</button>
            </div>
             <div className="divide-y divide-gray-100">
              {coaches.map(c => (
                <div key={c.id} className="p-4 flex justify-between items-center">
                   <div>
                    <div className="font-bold text-gray-900">{c.name}</div>
                    <div className="text-xs text-gray-500">{c.specialty} • ₹{c.hourlyRate}/hr</div>
                  </div>
                   <span className="text-xs text-green-600 font-medium">Available</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
             <div className="flex">
               <div className="flex-shrink-0">
                 <ShieldAlert className="h-5 w-5 text-blue-400" aria-hidden="true" />
               </div>
               <div className="ml-3">
                 <p className="text-sm text-blue-700">
                   Pricing rules are evaluated dynamically for every booking query. Rules stack on top of each other. 
                   Ensure you don't create conflicting multipliers that make prices astronomical.
                 </p>
               </div>
             </div>
           </div>

           <div className="grid gap-4">
             {rules.map(rule => (
               <div key={rule.id} className={`bg-white p-6 rounded-xl border-l-4 shadow-sm flex justify-between items-center ${rule.isActive ? 'border-primary-500' : 'border-gray-300 opacity-75'}`}>
                 <div>
                   <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg text-gray-900">{rule.name}</h3>
                      <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${rule.type === 'MULTIPLIER' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>
                        {rule.type}
                      </span>
                   </div>
                   <p className="text-gray-500 text-sm mt-1">{rule.description}</p>
                   <div className="mt-2 flex gap-2 text-xs text-gray-400 font-mono bg-gray-50 p-2 rounded inline-block">
                      {rule.conditions.startHour && <span>Time: {rule.conditions.startHour}:00 - {rule.conditions.endHour}:00</span>}
                      {rule.conditions.daysOfWeek && <span>Days: {rule.conditions.daysOfWeek.join(', ')}</span>}
                      {rule.conditions.courtType && <span>Target: {rule.conditions.courtType}</span>}
                      <span className="text-gray-600 font-bold ml-2">
                        Effect: {rule.type === 'MULTIPLIER' ? `x${rule.value}` : `+₹${rule.value}`}
                      </span>
                   </div>
                 </div>
                 
                 <button 
                  onClick={() => toggleRule(rule.id)}
                  className={`p-2 rounded-lg transition-colors ${rule.isActive ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`}
                 >
                   {rule.isActive ? <CheckSquare className="w-8 h-8" /> : <XSquare className="w-8 h-8" />}
                 </button>
               </div>
             ))}
           </div>
        </div>
      )}
    </div>
  );
}
