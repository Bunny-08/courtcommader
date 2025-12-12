<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# CourtCommander 🏸

A comprehensive, client-side sports facility booking platform built with React and Tailwind CSS. This application manages bookings for multiple sports (Badminton, Tennis, Squash), dynamic pricing, and inventory management without requiring a backend server.

## 🚀 Key Features

### 1. Booking System
- **Visual Grid**: A clean, responsive time-slot grid showing availability across different courts and sports.
- **Multi-Sport Support**: Configure and book Badminton, Tennis, and Squash courts.
- **Conflict Detection**: Prevents double bookings automatically.
- **Date Navigation**: Simple pill-based navigation to browse upcoming days.

### 2. Resource Management (Add-ons)
- **Equipment Rentals**: Users can rent rackets and shoes. Stock is tracked per time slot (e.g., if you have 10 rackets, you can't rent 11 in the same hour).
- **Coach Booking**: Option to hire specific coaches (e.g., "Coach Mike - Badminton Pro") for an additional hourly fee. Checks coach availability to prevent double-booking.

### 3. Dynamic Pricing Engine
The app uses a rule-based pricing engine found in `services/mockDb.js`.
- **Base Price**: Every court has a base hourly rate.
- **Multipliers**: E.g., "Peak Hour Surge" (x1.2 during 6 PM - 9 PM).
- **Fixed Add-ons**: E.g., "Weekend Premium" (+₹50 on Sat/Sun).
- **Real-time Calculation**: Prices update instantly in the booking modal as you add items.

### 4. Admin Dashboard
- **Resource Control**: Enable/Disable specific courts or coaches (e.g., for maintenance).
- **Rule Management**: Toggle pricing rules on/off instantly.

### 5. Tech Stack
- **Frontend**: React 19
- **Styling**: Tailwind CSS, Lucide React (Icons)
- **Utilities**: `date-fns` for robust date math.
- **Persistence**: **Local Storage**. The app uses a repository pattern (`MockDB`) to simulate a database. Data persists across page reloads.

## 📂 Project Structure

```
/
├── index.html          # Entry point with Tailwind CDN
├── App.jsx             # Main layout and routing logic
├── types.js            # Runtime type/constants equivalents
├── constants.js        # Seed data (Initial courts, prices, inventory)
├── services/
│   └── mockDb.js       # The "Backend". Handles CRUD, logic, and validation.
└── pages/
    ├── BookingPage.jsx # Main calendar and booking flow
    ├── AdminPage.jsx   # Dashboard for facility managers
    └── HistoryPage.jsx # User booking history
```

## ⚙️ Logic Deep Dive

### The Mock Database (`services/mockDb.js`)
Instead of a real backend, we use a class that wraps `localStorage`.
- **`isCourtAvailable`**: Iterates through existing bookings to find time conflicts.
- **`calculatePrice`**: Chains active pricing rules to determine the final cost.
- **`createBooking`**: Performs atomic checks (availability, stock levels) before committing data to storage.

### Customization
To change the initial data (prices, court names, opening hours), edit `constants.js`.
*Note: If you change constants, you may need to clear your browser's Local Storage or change the `LS_KEYS` versions in `services/mockDb.js` to see changes.*

## 🛠️ Setup

1. **Install dependencies** (if running locally):
   ```bash
   npm install
   ```
2. **Run the development server**:
   ```bash
   npm run dev
   ```

## 📱 Mobile Support
The application is fully responsive. The booking grid adapts to horizontal scrolling on smaller screens, and the simplified header/navigation works seamlessly on mobile devices.
<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1i5pjaby-iWjgD4vu6o5ztc7NkYLsgL9N

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
