import { ResourceType, RuleType } from '../types';
import { SEED_COURTS, SEED_COACHES, SEED_EQUIPMENT, SEED_RULES, MOCK_USER_ID } from '../constants';

const LS_KEYS = {
  COURTS: 'cc_courts_v2',
  EQUIPMENT: 'cc_equipment_v2',
  COACHES: 'cc_coaches_v2',
  RULES: 'cc_rules_v2',
  BOOKINGS: 'cc_bookings_v2',
  WAITLIST: 'cc_waitlist_v2'
};

// --- Storage Helpers ---
const load = (key, seed) => {
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(stored);
};

const save = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// --- Repository Class ---
class MockDB {
  getCourts = () => load(LS_KEYS.COURTS, SEED_COURTS);
  saveCourts = (data) => save(LS_KEYS.COURTS, data);

  getEquipment = () => load(LS_KEYS.EQUIPMENT, SEED_EQUIPMENT);
  saveEquipment = (data) => save(LS_KEYS.EQUIPMENT, data);

  getCoaches = () => load(LS_KEYS.COACHES, SEED_COACHES);
  saveCoaches = (data) => save(LS_KEYS.COACHES, data);

  getRules = () => load(LS_KEYS.RULES, SEED_RULES);
  saveRules = (data) => save(LS_KEYS.RULES, data);

  getBookings = () => load(LS_KEYS.BOOKINGS, []);
  saveBookings = (data) => save(LS_KEYS.BOOKINGS, data);

  getWaitlist = () => load(LS_KEYS.WAITLIST, []);
  saveWaitlist = (data) => save(LS_KEYS.WAITLIST, data);

  // --- Availability Logic ---

  /**
   * Checks if a court is available at a specific slot
   */
  isCourtAvailable(courtId, date, hour) {
    const bookings = this.getBookings();
    return !bookings.some(b => 
      b.status === 'CONFIRMED' &&
      b.date === date && 
      hour >= b.startTime && 
      hour < b.endTime &&
      b.items.some(i => i.resourceType === ResourceType.COURT && i.resourceId === courtId)
    );
  }

  /**
   * Checks availability of coaches
   */
  getAvailableCoaches(date, hour) {
    const bookings = this.getBookings();
    const allCoaches = this.getCoaches().filter(c => c.isActive);
    
    return allCoaches.filter(coach => {
      const isBooked = bookings.some(b => 
        b.status === 'CONFIRMED' &&
        b.date === date && 
        hour >= b.startTime && 
        hour < b.endTime &&
        b.items.some(i => i.resourceType === ResourceType.COACH && i.resourceId === coach.id)
      );
      return !isBooked;
    });
  }

  /**
   * Checks stock for equipment at a specific slot
   */
  getAvailableEquipmentStock(equipmentId, date, hour) {
    const equipment = this.getEquipment().find(e => e.id === equipmentId);
    if (!equipment) return 0;

    const bookings = this.getBookings();
    const usedQuantity = bookings
      .filter(b => b.status === 'CONFIRMED' && b.date === date && hour >= b.startTime && hour < b.endTime)
      .reduce((acc, b) => {
        const item = b.items.find(i => i.resourceType === ResourceType.EQUIPMENT && i.resourceId === equipmentId);
        return acc + (item ? item.quantity : 0);
      }, 0);

    return Math.max(0, equipment.totalStock - usedQuantity);
  }

  // --- Pricing Engine ---
  
  calculatePrice(courtId, dateStr, hour, coachId, equipmentMap) {
    const court = this.getCourts().find(c => c.id === courtId);
    if (!court) throw new Error("Court not found");

    const rules = this.getRules().filter(r => r.isActive);
    const date = new Date(dateStr);
    const dayOfWeek = date.getDay(); // 0 = Sun

    let unitPrice = court.basePricePerHour;
    const adjustments = [];

    // 1. Apply Rules to Court Price
    rules.forEach(rule => {
      let matches = true;
      if (rule.conditions.daysOfWeek && !rule.conditions.daysOfWeek.includes(dayOfWeek)) matches = false;
      if (rule.conditions.startHour !== undefined && hour < rule.conditions.startHour) matches = false;
      if (rule.conditions.endHour !== undefined && hour >= rule.conditions.endHour) matches = false;
      if (rule.conditions.courtType && rule.conditions.courtType !== court.type) matches = false;

      if (matches) {
        if (rule.type === RuleType.MULTIPLIER) {
          const increase = unitPrice * (rule.value - 1);
          unitPrice *= rule.value;
          adjustments.push({ name: `${rule.name} (x${rule.value})`, amount: increase });
        } else if (rule.type === RuleType.FIXED_ADD) {
          unitPrice += rule.value;
          adjustments.push({ name: `${rule.name} (+₹${rule.value})`, amount: rule.value });
        }
      }
    });

    let total = unitPrice;

    // 2. Add Coach
    if (coachId) {
      const coach = this.getCoaches().find(c => c.id === coachId);
      if (coach) {
        total += coach.hourlyRate;
        adjustments.push({ name: `Coach: ${coach.name}`, amount: coach.hourlyRate });
      }
    }

    // 3. Add Equipment
    if (equipmentMap) {
      const allEq = this.getEquipment();
      Object.entries(equipmentMap).forEach(([eqId, qty]) => {
        if (qty > 0) {
          const eq = allEq.find(e => e.id === eqId);
          if (eq) {
            const cost = eq.pricePerUnit * qty;
            total += cost;
            adjustments.push({ name: `${eq.name} (x${qty})`, amount: cost });
          }
        }
      });
    }

    return {
      base: court.basePricePerHour,
      adjustments,
      total: parseFloat(total.toFixed(2))
    };
  }

  // --- Transactions ---

  createBooking(courtId, date, hour, coachId, equipmentMap) {
    // 1. Atomic Check
    if (!this.isCourtAvailable(courtId, date, hour)) throw new Error("Court no longer available");
    
    if (coachId) {
      const coaches = this.getAvailableCoaches(date, hour);
      if (!coaches.some(c => c.id === coachId)) throw new Error("Coach no longer available");
    }

    const allEq = this.getEquipment();
    for (const [eqId, qty] of Object.entries(equipmentMap || {})) {
      if (qty > 0) {
        const stock = this.getAvailableEquipmentStock(eqId, date, hour);
        if (stock < qty) throw new Error(`Not enough stock for ${allEq.find(e=>e.id===eqId)?.name}`);
      }
    }

    // 2. Calculate Final Price
    const priceData = this.calculatePrice(courtId, date, hour, coachId || undefined, equipmentMap);

    // 3. Construct Booking Object
    const items = [];
    items.push({ 
      resourceId: courtId, 
      resourceType: ResourceType.COURT, 
      quantity: 1, 
      priceSnapshot: priceData.total // Simplified for demo
    });

    if (coachId) items.push({ resourceId: coachId, resourceType: ResourceType.COACH, quantity: 1, priceSnapshot: 0 });
    
    Object.entries(equipmentMap || {}).forEach(([eqId, qty]) => {
      if(qty > 0) items.push({ resourceId: eqId, resourceType: ResourceType.EQUIPMENT, quantity: qty, priceSnapshot: 0 });
    });

    const newBooking = {
      id: crypto.randomUUID(),
      userId: MOCK_USER_ID,
      date,
      startTime: hour,
      endTime: hour + 1,
      items,
      totalPrice: priceData.total,
      status: 'CONFIRMED',
      createdAt: Date.now()
    };

    const bookings = this.getBookings();
    bookings.push(newBooking);
    this.saveBookings(bookings);
    return newBooking;
  }

  cancelBooking(bookingId) {
    const bookings = this.getBookings();
    const idx = bookings.findIndex(b => b.id === bookingId);
    if (idx > -1) {
      bookings[idx].status = 'CANCELLED';
      this.saveBookings(bookings);
      
      // Bonus: Check waitlist
      const booking = bookings[idx];
      const courtId = booking.items.find(i => i.resourceType === ResourceType.COURT)?.resourceId;
      this.processWaitlist(booking.date, booking.startTime, courtId);
    }
  }

  addToWaitlist(courtId, date, hour) {
    const list = this.getWaitlist();
    list.push({
      id: crypto.randomUUID(),
      courtId,
      date,
      hour,
      userId: MOCK_USER_ID,
      createdAt: Date.now()
    });
    this.saveWaitlist(list);
  }

  processWaitlist(date, hour, courtId) {
    // In a real app, this would trigger an email.
    // Here we just log it or we could update a "notifications" state.
    const list = this.getWaitlist();
    const nextInLine = list.filter(w => w.date === date && w.hour === hour && w.courtId === courtId).sort((a,b) => a.createdAt - b.createdAt)[0];
    
    if (nextInLine) {
      console.log(`Waitlist Notification: Slot freed for User ${nextInLine.userId} on ${date} ${hour}:00`);
      // Remove from waitlist
      this.saveWaitlist(list.filter(w => w.id !== nextInLine.id));
    }
  }
}

export const db = new MockDB();
