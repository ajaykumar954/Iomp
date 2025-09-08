const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const gpsSimulation = require('../simulation');

// Start GPS simulation when module loads
gpsSimulation.start();

// GET /api/tracking - Get all active buses
router.get('/', (req, res) => {
  const buses = gpsSimulation.getBusData();

  res.json({
    success: true,
    data: buses,
    count: buses.length,
    lastUpdate: new Date().toISOString(),
    simulationStatus: gpsSimulation.getStatus()
  });
});

// GET /api/tracking/route/:routeId - Get buses for specific route
router.get('/route/:routeId', (req, res) => {
  const buses = gpsSimulation.getBusesByRoute(req.params.routeId);

  res.json({
    success: true,
    data: buses,
    count: buses.length,
    routeId: req.params.routeId
  });
});

// GET /api/tracking/bus/:busId - Get specific bus location
router.get('/bus/:busId', (req, res) => {
  const bus = gpsSimulation.getBusById(req.params.busId);
  
  if (!bus) {
    return res.status(404).json({
      success: false,
      message: 'Bus not found'
    });
  }

  res.json({
    success: true,
    data: bus
  });
});

// GET /api/tracking/stop/:stopId/arrivals - Get estimated arrivals for a stop
router.get('/stop/:stopId/arrivals', (req, res) => {
  const allBuses = gpsSimulation.getBusData();
  const stopArrivals = allBuses
    .filter(bus => bus.nextStopId === req.params.stopId)
    .map(bus => ({
      busId: bus.id,
      routeNumber: bus.routeNumber,
      estimatedArrival: bus.estimatedArrival,
      currentOccupancy: bus.currentOccupancy,
      capacity: bus.capacity,
      occupancyLevel: bus.currentOccupancy / bus.capacity > 0.8 ? 'high' : 
                     bus.currentOccupancy / bus.capacity > 0.5 ? 'medium' : 'low'
    }))
    .sort((a, b) => new Date(a.estimatedArrival) - new Date(b.estimatedArrival));

  res.json({
    success: true,
    data: stopArrivals,
    stopId: req.params.stopId,
    count: stopArrivals.length
  });
});

// POST /api/tracking/update/:busId - Update bus location (for GPS devices)
router.post('/update/:busId', (req, res) => {
  const { latitude, longitude, speed, occupancy } = req.body;
  const busIndex = activeBuses.findIndex(b => b.id === req.params.busId);
  
  if (busIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Bus not found'
    });
  }

  // Update bus location
  activeBuses[busIndex] = {
    ...activeBuses[busIndex],
    currentLocation: {
      latitude: latitude || activeBuses[busIndex].currentLocation.latitude,
      longitude: longitude || activeBuses[busIndex].currentLocation.longitude,
      timestamp: new Date().toISOString()
    },
    speed: speed || activeBuses[busIndex].speed,
    currentOccupancy: occupancy !== undefined ? occupancy : activeBuses[busIndex].currentOccupancy
  };

  res.json({
    success: true,
    message: 'Bus location updated successfully',
    data: activeBuses[busIndex]
  });
});

module.exports = router;
