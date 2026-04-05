const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// Mock data for bus routes (in production, this would come from a database)
let busRoutes = [
  {
    id: '1',
    name: 'Secunderabad → Charminar',
    routeNumber: 'TSRTC-1',
    stops: [
      { id: '1', name: 'Secunderabad Junction', latitude: 17.4399, longitude: 78.4983 },
      { id: '2', name: 'Paradise Circle', latitude: 17.4435, longitude: 78.4804 },
      { id: '3', name: 'Tank Bund', latitude: 17.4239, longitude: 78.4738 },
      { id: '4', name: 'Afzalgunj', latitude: 17.3700, longitude: 78.4800 },
      { id: '5', name: 'Charminar', latitude: 17.3616, longitude: 78.4747 }
    ],
    color: '#FF5733',
    isActive: true
  },

  {
    id: '2',
    name: 'Hitech City → Koti',
    routeNumber: 'TSRTC-2',
    stops: [
      { id: '6', name: 'Hitech City', latitude: 17.4435, longitude: 78.3772 },
      { id: '7', name: 'Madhapur', latitude: 17.4483, longitude: 78.3915 },
      { id: '8', name: 'Jubilee Hills', latitude: 17.4316, longitude: 78.4070 },
      { id: '9', name: 'Panjagutta', latitude: 17.4260, longitude: 78.4520 },
      { id: '10', name: 'Lakdikapul', latitude: 17.4030, longitude: 78.4620 },
      { id: '11', name: 'Koti', latitude: 17.3850, longitude: 78.4867 }
    ],
    color: '#33A1FF',
    isActive: true
  },

  {
    id: '3',
    name: 'LB Nagar → Mehdipatnam',
    routeNumber: 'TSRTC-3',
    stops: [
      { id: '12', name: 'LB Nagar', latitude: 17.3450, longitude: 78.5520 },
      { id: '13', name: 'Dilsukhnagar', latitude: 17.3688, longitude: 78.5247 },
      { id: '14', name: 'Malakpet', latitude: 17.3731, longitude: 78.4900 },
      { id: '15', name: 'Nampally', latitude: 17.3925, longitude: 78.4716 },
      { id: '16', name: 'Mehdipatnam', latitude: 17.3984, longitude: 78.4380 }
    ],
    color: '#28B463',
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
