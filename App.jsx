import React, { useState } from 'react';
import { Calendar, Settings, List, Dumbbell } from 'lucide-react';
import BookingPage from './pages/BookingPage';
import AdminPage from './pages/AdminPage';
import HistoryPage from './pages/HistoryPage';

export default function App() {
  const [currentView, setCurrentView] = useState('BOOKING');

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      {/* Minimalist Header */}
      <header className="border-b border-gray-100 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="bg-primary-600 p-1.5 rounded-lg text-white">
               <Dumbbell className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">CourtCommander</span>
          </div>
          
          <nav className="flex p-1 space-x-1 bg-gray-100 rounded-xl">
            <NavButton 
              active={currentView === 'BOOKING'} 
              onClick={() => setCurrentView('BOOKING')}
              label="Book"
            />
            <NavButton 
              active={currentView === 'HISTORY'} 
              onClick={() => setCurrentView('HISTORY')}
              label="My Bookings"
            />
            <NavButton 
              active={currentView === 'ADMIN'} 
              onClick={() => setCurrentView('ADMIN')}
              label="Admin"
            />
          </nav>
        </div>
      </header>

      {/* Main Content Centered */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {currentView === 'BOOKING' && <BookingPage />}
        {currentView === 'ADMIN' && <AdminPage />}
        {currentView === 'HISTORY' && <HistoryPage />}
      </main>
    </div>
  );
}

const NavButton = ({ active, onClick, label }) => (
  <button
    onClick={onClick}
    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 
      ${active ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
  >
    {label}
  </button>
);
