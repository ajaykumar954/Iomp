const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// Mock data for bus routes (in production, this would come from a database)
let busRoutes = [
  {
    id: '1',
    name: 'City Center - Railway Station',
    routeNumber: 'R1',
    stops: [
      { id: '1', name: 'City Center', latitude: 30.7333, longitude: 76.7794 },
      { id: '2', name: 'Mall Road', latitude: 30.7400, longitude: 76.7850 },
      { id: '3', name: 'University', latitude: 30.7500, longitude: 76.7900 },
      { id: '4', name: 'Hospital', latitude: 30.7600, longitude: 76.7950 },
      { id: '5', name: 'Railway Station', latitude: 30.7700, longitude: 76.8000 }
    ],
    color: '#FF6B6B',
    isActive: true
  },
  {
    id: '2',
    name: 'Market - IT Park',
    routeNumber: 'R2',
    stops: [
      { id: '6', name: 'Main Market', latitude: 30.7200, longitude: 76.7700 },
      { id: '7', name: 'Bus Stand', latitude: 30.7300, longitude: 76.7750 },
      { id: '8', name: 'IT Park Gate', latitude: 30.7450, longitude: 76.7880 },
      { id: '9', name: 'IT Park Center', latitude: 30.7480, longitude: 76.7920 }
    ],
    color: '#4ECDC4',
    isActive: true
  }
];

// GET /api/buses - Get all bus routes
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: busRoutes,
    count: busRoutes.length
  });
});

// GET /api/buses/:id - Get specific bus route
router.get('/:id', (req, res) => {
  const route = busRoutes.find(r => r.id === req.params.id);
  
  if (!route) {
    return res.status(404).json({
      success: false,
      message: 'Bus route not found'
    });
  }
  
  res.json({
    success: true,
    data: route
  });
});

// POST /api/buses - Create new bus route (for admin use)
router.post('/', (req, res) => {
  const { name, routeNumber, stops, color } = req.body;
  
  const newRoute = {
    id: uuidv4(),
    name,
    routeNumber,
    stops: stops || [],
    color: color || '#FF6B6B',
    isActive: true,
    createdAt: new Date().toISOString()
  };
  
  busRoutes.push(newRoute);
  
  res.status(201).json({
    success: true,
    message: 'Bus route created successfully',
    data: newRoute
  });
});

module.exports = router;
