import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { format } from 'date-fns';
import { Calendar, Clock, DollarSign, Ban } from 'lucide-react';

export default function HistoryPage() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    // In a real app, filter by User ID
    setBookings(db.getBookings().sort((a,b) => b.createdAt - a.createdAt));
  }, []);

  const handleCancel = (id) => {
    if(confirm('Are you sure you want to cancel this booking?')) {
        db.cancelBooking(id);
        setBookings(db.getBookings().sort((a,b) => b.createdAt - a.createdAt));
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Booking History</h1>
      <div className="space-y-4">
        {bookings.length === 0 && (
            <div className="text-center py-12 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
                No bookings found. Go play some badminton!
            </div>
        )}
        {bookings.map(booking => {
            const courtItem = booking.items.find(i => i.resourceType === 'COURT');
            const courtName = db.getCourts().find(c => c.id === courtItem?.resourceId)?.name || 'Unknown Court';
            
            return (
                <div key={booking.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                             <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {booking.status}
                             </span>
                             <span className="text-gray-400 text-xs">#{booking.id.slice(0,8)}</span>
                        </div>
                        <h3 className="font-bold text-lg text-gray-900">{courtName}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {format(new Date(booking.date), 'MMM d, yyyy')}
                            </div>
                            <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {booking.startTime}:00 - {booking.endTime}:00
                            </div>
                            <div className="flex items-center gap-1 text-gray-900 font-medium">
                                <span>₹</span>
                                {booking.totalPrice.toFixed(2)}
                            </div>
                        </div>
                        {/* Items summary */}
                        <div className="text-xs text-gray-400 mt-2">
                            Includes: {booking.items.filter(i => i.resourceType !== 'COURT').map(i => {
                                if (i.resourceType === 'COACH') return 'Coach';
                                const eqName = db.getEquipment().find(e => e.id === i.resourceId)?.name;
                                return `${i.quantity}x ${eqName}`;
                            }).join(', ') || 'No extras'}
                        </div>
                    </div>

                    {booking.status === 'CONFIRMED' && (
                        <button 
                            onClick={() => handleCancel(booking.id)}
                            className="text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-transparent hover:border-red-100 flex items-center gap-2"
                        >
                            <Ban className="w-4 h-4" />
                            Cancel
                        </button>
                    )}
                </div>
            );
        })}
      </div>
    </div>
  );
}
