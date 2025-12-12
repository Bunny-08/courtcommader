import React, { useState, useEffect } from 'react';
import { format, addDays } from 'date-fns';
import { db } from '../services/mockDb';
import { HOURS_OF_OPERATION } from '../constants';
import { CheckCircle2, AlertCircle } from 'lucide-react';

// Polyfill for startOfDay
const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export default function BookingPage() {
  const [selectedDate, setSelectedDate] = useState(startOfDay(new Date()));
  const [courts, setCourts] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    setCourts(db.getCourts().filter(c => c.isActive));
  }, [refreshTrigger]);

  const refresh = () => setRefreshTrigger(prev => prev + 1);

  const days = Array.from({ length: 7 }, (_, i) => addDays(startOfDay(new Date()), i));
  const hours = Array.from(
    { length: HOURS_OF_OPERATION.end - HOURS_OF_OPERATION.start }, 
    (_, i) => HOURS_OF_OPERATION.start + i
  );

  return (
    <div className="space-y-6">
      {/* Simple Date Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {days.map(day => {
            const isSelected = format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
            return (
                <button
                    key={day.toISOString()}
                    onClick={() => setSelectedDate(day)}
                    className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${
                    isSelected
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                    }`}
                >
                    {format(day, 'EEE, MMM d')}
                </button>
            )
        })}
      </div>

      {/* Clean Grid */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
            <div className="min-w-max grid grid-cols-[60px_repeat(5,1fr)] divide-x divide-gray-100">
            {/* Header */}
            <div className="p-3 bg-gray-50 border-b border-gray-100"></div>
            {courts.map(court => (
                <div key={court.id} className="p-3 bg-gray-50 border-b border-gray-100 text-center">
                    <div className="font-bold text-gray-800 text-sm">{court.name}</div>
                    <div className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">{court.sport}</div>
                </div>
            ))}

            {/* Slots */}
            {hours.map(hour => (
                <React.Fragment key={hour}>
                <div className="p-3 text-xs font-mono text-gray-400 flex items-center justify-center border-b border-gray-100 bg-gray-50/30">
                    {format(new Date().setHours(hour, 0), 'ha')}
                </div>
                {courts.map(court => {
                    const isAvailable = db.isCourtAvailable(court.id, format(selectedDate, 'yyyy-MM-dd'), hour);
                    const isPast = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') && hour < new Date().getHours();
                    
                    return (
                    <div key={`${court.id}-${hour}`} className="border-b border-gray-100 p-1 h-16">
                        <button
                        disabled={!isAvailable || isPast}
                        onClick={() => setSelectedSlot({ courtId: court.id, hour })}
                        className={`w-full h-full rounded text-xs font-medium transition-all flex flex-col items-center justify-center gap-0.5 ${
                            isPast 
                            ? 'bg-gray-50 text-gray-300'
                            : !isAvailable
                            ? 'bg-red-50 text-red-400 cursor-not-allowed'
                            : 'bg-white text-primary-600 border border-primary-100 hover:bg-primary-600 hover:text-white hover:border-primary-600'
                        }`}
                        >
                        {isPast ? '—' : !isAvailable ? 'Booked' : (
                            <>
                                <span>Book</span>
                                <span className="opacity-60 text-[10px]">₹{court.basePricePerHour}</span>
                            </>
                        )}
                        </button>
                    </div>
                    );
                })}
                </React.Fragment>
            ))}
            </div>
        </div>
      </div>

      {selectedSlot && (
        <BookingModal 
          slot={selectedSlot} 
          date={selectedDate} 
          onClose={() => { setSelectedSlot(null); refresh(); }}
          onSuccess={() => { setSelectedSlot(null); refresh(); }}
        />
      )}
    </div>
  );
}

function BookingModal({ slot, date, onClose, onSuccess }) {
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [equipment, setEquipment] = useState({});
  const [priceData, setPriceData] = useState(null);
  const [error, setError] = useState('');
  
  const court = db.getCourts().find(c => c.id === slot.courtId);
  const coaches = db.getAvailableCoaches(format(date, 'yyyy-MM-dd'), slot.hour);
  const allEquipment = db.getEquipment();

  useEffect(() => {
    if (!court) return;
    try {
      setPriceData(db.calculatePrice(court.id, format(date, 'yyyy-MM-dd'), slot.hour, selectedCoach || undefined, equipment));
    } catch (e) { console.error(e); }
  }, [court, date, slot.hour, selectedCoach, equipment]);

  const handleBook = () => {
    try {
      db.createBooking(slot.courtId, format(date, 'yyyy-MM-dd'), slot.hour, selectedCoach, equipment);
      onSuccess();
    } catch (e) { setError(e.message); }
  };

  if (!court) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Simple Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <div>
                <h2 className="text-lg font-bold text-gray-900">Confirm Booking</h2>
                <div className="text-sm text-gray-500">{format(date, 'MMM d')} • {slot.hour}:00 • {court.name}</div>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl">✕</button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded flex items-center gap-2"><AlertCircle size={14}/> {error}</div>}

          {/* Coach Selection */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-700">Add Coach (Optional)</h3>
            <select 
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                onChange={(e) => setSelectedCoach(e.target.value || null)}
                value={selectedCoach || ''}
            >
                <option value="">No Coach</option>
                {coaches.map(c => <option key={c.id} value={c.id}>{c.name} ({c.specialty}) +₹{c.hourlyRate}</option>)}
            </select>
          </div>

          {/* Equipment Selection */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Rent Equipment</h3>
            {allEquipment.map(item => {
                const stock = db.getAvailableEquipmentStock(item.id, format(date, 'yyyy-MM-dd'), slot.hour);
                const qty = equipment[item.id] || 0;
                return (
                    <div key={item.id} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">{item.name} <span className="text-gray-400">(₹{item.pricePerUnit})</span></span>
                        <div className="flex items-center gap-3">
                             <button onClick={() => setEquipment(p => ({...p, [item.id]: Math.max(0, qty - 1)}))} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-600">-</button>
                             <span className="w-4 text-center">{qty}</span>
                             <button disabled={qty >= stock} onClick={() => setEquipment(p => ({...p, [item.id]: qty + 1}))} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-600 disabled:opacity-30">+</button>
                        </div>
                    </div>
                )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-100">
           <div>
             <div className="text-xs text-gray-500 uppercase font-bold tracking-wide">Total</div>
             <div className="text-2xl font-bold text-primary-600">₹{priceData?.total || 0}</div>
           </div>
           <button 
            onClick={handleBook}
            className="bg-gray-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-black transition-colors flex items-center gap-2"
           >
             <CheckCircle2 size={18} />
             Confirm
           </button>
        </div>
      </div>
    </div>
  );
}
