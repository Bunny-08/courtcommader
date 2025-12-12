import { CourtType, RuleType } from './types';

export const SEED_COURTS = [
  { id: 'c1', name: 'Badminton Court A', type: CourtType.INDOOR, sport: 'Badminton', basePricePerHour: 400, isActive: true },
  { id: 'c2', name: 'Badminton Court B', type: CourtType.INDOOR, sport: 'Badminton', basePricePerHour: 400, isActive: true },
  { id: 'c3', name: 'Badminton Outdoor', type: CourtType.OUTDOOR, sport: 'Badminton', basePricePerHour: 200, isActive: true },
  { id: 'c4', name: 'Tennis Clay Court', type: CourtType.OUTDOOR, sport: 'Tennis', basePricePerHour: 600, isActive: true },
  { id: 'c5', name: 'Squash Court 1', type: CourtType.INDOOR, sport: 'Squash', basePricePerHour: 500, isActive: true },
];

export const SEED_EQUIPMENT = [
  { id: 'e1', name: 'Pro Racket', totalStock: 10, pricePerUnit: 80 },
  { id: 'e2', name: 'Standard Racket', totalStock: 20, pricePerUnit: 50 },
  { id: 'e3', name: 'Sport Shoes', totalStock: 15, pricePerUnit: 60 },
  { id: 'e4', name: 'Tennis Racket', totalStock: 8, pricePerUnit: 100 },
];

export const SEED_COACHES = [
  { id: 'ch1', name: 'Coach Mike', hourlyRate: 300, specialty: 'Badminton Pro', isActive: true },
  { id: 'ch2', name: 'Coach Sarah', hourlyRate: 400, specialty: 'Tennis Expert', isActive: true },
  { id: 'ch3', name: 'Coach David', hourlyRate: 250, specialty: 'Fitness & Agility', isActive: true },
];

export const SEED_RULES = [
  {
    id: 'r1',
    name: 'Peak Hour Surge',
    description: '20% extra during 6PM - 9PM',
    isActive: true,
    type: RuleType.MULTIPLIER,
    value: 1.2,
    conditions: { startHour: 18, endHour: 21 }
  },
  {
    id: 'r2',
    name: 'Weekend Premium',
    description: '₹50 flat fee on weekends',
    isActive: true,
    type: RuleType.FIXED_ADD,
    value: 50,
    conditions: { daysOfWeek: [0, 6] }
  },
  {
    id: 'r3',
    name: 'Indoor Luxury Tax',
    description: '10% extra for indoor courts',
    isActive: true,
    type: RuleType.MULTIPLIER,
    value: 1.1,
    conditions: { courtType: CourtType.INDOOR }
  }
];

export const HOURS_OF_OPERATION = { start: 6, end: 23 }; // 6 AM to 11 PM
export const MOCK_USER_ID = "user_123"; // Simulating a logged-in user
