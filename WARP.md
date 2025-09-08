# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Common Development Commands

### Build & Run
```bash
# Install all dependencies (root and backend)
npm run install-deps

# Development mode with auto-reload
npm run dev

# Production mode
npm start

# Alternative backend development
cd backend && npm run dev
```

### Testing & Debugging
```bash
# Health check
curl http://localhost:3000/api/health

# Test API endpoints
curl http://localhost:3000/api/buses
curl http://localhost:3000/api/tracking
curl http://localhost:3000/api/tracking/route/1
curl http://localhost:3000/api/tracking/stop/2/arrivals
```

### GPS Simulation Control
The GPS simulation automatically starts when the tracking API loads. You can control it programmatically:
```javascript
const gpsSimulation = require('./backend/simulation');

// Start/stop simulation
gpsSimulation.start();
gpsSimulation.stop();

// Add test bus
gpsSimulation.addBus('1', { speed: 25, currentOccupancy: 20 });

// Check simulation status
gpsSimulation.getStatus();
```

## Architecture Overview

### Core Structure
This is a **full-stack Node.js application** optimized for **low-bandwidth public transport tracking**:

- **Frontend**: Vanilla JavaScript SPA with mobile-first responsive design
- **Backend**: Express.js REST API with in-memory data store (MVP-level)
- **Real-time System**: GPS simulation engine that moves buses along predefined routes
- **Data Flow**: Frontend polls API every 30 seconds for real-time updates

### Key Design Patterns

**1. GPS Simulation Engine** (`backend/simulation.js`)
- Singleton pattern managing all bus movements
- Physics-based interpolation between bus stops
- Automatic passenger boarding/alighting simulation
- Realistic GPS coordinate noise generation

**2. API Structure** (REST with consistent response format)
```javascript
{
  "success": true,
  "data": [...],
  "count": 2,
  "message": "Optional message"
}
```

**3. Low-Bandwidth Optimization**
- Gzip compression on all responses
- 30-second cache headers for real-time data
- Minimal JSON payloads (< 10KB per API call)
- Request batching in frontend
- Optimized fetch with timeout and retry logic

**4. Real-time Data Architecture**
- Bus positions update every 5 seconds in simulation
- Frontend auto-refresh every 30 seconds
- Estimated arrival times calculated from current speed/position
- Occupancy levels dynamically simulated

### Critical Components

**GPS Simulation Engine** (`backend/simulation.js`)
- Manages 3 buses across 2 predefined routes
- Linear interpolation between stops with realistic timing
- Direction reversal at route endpoints
- Real-time passenger count simulation
- Provides all data for tracking APIs

**Route Management** (`backend/routes/`)
- `busRoutes.js`: Static route definitions with stops and coordinates
- `trackingRoutes.js`: Real-time bus location and arrival data from simulation
- `scheduleRoutes.js`: Time-based schedule logic with peak hour support

**Frontend Real-time Engine** (`frontend/script.js`)
- `TransportTracker` class handles all UI state and API communication
- Auto-refresh mechanism with network status detection
- Optimized fetch with timeout/retry for poor connections
- Route selection triggers real-time data loading

### Data Models

**Bus Object Structure**
```javascript
{
  id: "bus-001",
  routeId: "1",
  routeNumber: "R1", 
  currentStopIndex: 2,
  direction: 1, // 1 = forward, -1 = backward
  progress: 0.7, // 0-1 between current and next stop
  speed: 25, // km/h
  capacity: 40,
  currentOccupancy: 22,
  status: "in_service",
  currentLocation: { latitude, longitude, timestamp },
  nextStopId: "3",
  estimatedArrival: "2024-01-01T12:03:00.000Z"
}
```

**Route Object Structure**
```javascript
{
  id: "1",
  name: "City Center - Railway Station",
  routeNumber: "R1",
  stops: [
    { id: "1", name: "City Center", latitude: 30.7333, longitude: 76.7794 }
  ],
  color: "#FF6B6B",
  isActive: true
}
```

## Development Guidelines

### Adding New Routes
1. Update `busRoutes.js` with new route definition and stops
2. Update `simulation.js` `getSimulationRoutes()` method
3. Add corresponding schedule in `scheduleRoutes.js`
4. Test with GPS simulation

### Modifying Bus Movement Logic
- All physics calculations are in `simulation.js` `simulateBusMovement()`
- Average stop distance assumed at 1km (configurable)
- Speed variations are ±2 km/h from base speed
- Bus direction reverses at route endpoints

### API Endpoint Patterns
- All endpoints return consistent JSON format
- Error handling follows `{ success: false, message: "..." }` pattern
- Route-specific data uses `/route/:routeId` pattern
- Real-time data includes timestamp fields

### Frontend State Management
- Single `TransportTracker` class manages all application state
- Route selection triggers cascade of data loading
- Network status detection with graceful offline fallback
- Auto-refresh only when route is selected and online

### Low-Bandwidth Considerations
- Keep API responses under 10KB
- Use 30-second cache headers for real-time endpoints
- Implement request batching where possible
- Optimize images and assets for mobile networks
- Test on slow connections (use browser dev tools throttling)

## Performance Targets

- **Initial load**: < 3 seconds on 2G networks
- **API response time**: < 500ms
- **Update frequency**: 30-second real-time updates
- **Data usage**: < 1MB per hour of usage
- **Bundle size**: < 50KB total frontend assets

## Testing the Simulation

The GPS simulation provides realistic bus movement for testing:
- Buses move at realistic speeds (15-35 km/h with variations)
- Passenger counts change at stops (±8 passengers)
- Arrival times are calculated from current position and speed
- GPS coordinates include realistic noise (±0.0001 degrees)

Access simulation status at: `GET /api/tracking` (includes `simulationStatus` field)

