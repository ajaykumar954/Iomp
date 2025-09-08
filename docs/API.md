# 🔌 Transport Tracker API Documentation

## Overview

The Transport Tracker API provides real-time access to bus locations, routes, schedules, and tracking information. All endpoints return JSON responses and are optimized for low-bandwidth connections.

**Base URL:** `http://localhost:3000/api`  
**Version:** 1.0  
**Content-Type:** `application/json`

## 🚌 Bus Routes API

### GET /buses
Get all available bus routes.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "City Center - Railway Station",
      "routeNumber": "R1",
      "stops": [
        {
          "id": "1",
          "name": "City Center",
          "latitude": 30.7333,
          "longitude": 76.7794
        }
      ],
      "color": "#FF6B6B",
      "isActive": true
    }
  ],
  "count": 2
}
```

### GET /buses/:id
Get specific bus route details.

**Parameters:**
- `id` (string): Route ID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "name": "City Center - Railway Station",
    "routeNumber": "R1",
    "stops": [...],
    "color": "#FF6B6B",
    "isActive": true
  }
}
```

### POST /buses
Create a new bus route (Admin only).

**Request Body:**
```json
{
  "name": "New Route Name",
  "routeNumber": "R3",
  "stops": [
    {
      "id": "10",
      "name": "Stop Name",
      "latitude": 30.7333,
      "longitude": 76.7794
    }
  ],
  "color": "#4ECDC4"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bus route created successfully",
  "data": {
    "id": "generated-uuid",
    "name": "New Route Name",
    "routeNumber": "R3",
    "stops": [...],
    "color": "#4ECDC4",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## 📍 Real-time Tracking API

### GET /tracking
Get all active buses with real-time locations.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "bus-001",
      "routeId": "1",
      "routeNumber": "R1",
      "currentLocation": {
        "latitude": 30.7350,
        "longitude": 76.7820,
        "timestamp": "2024-01-01T12:00:00.000Z"
      },
      "nextStopId": "2",
      "estimatedArrival": "2024-01-01T12:03:00.000Z",
      "capacity": 40,
      "currentOccupancy": 22,
      "speed": 25,
      "direction": "forward",
      "status": "in_service"
    }
  ],
  "count": 3,
  "lastUpdate": "2024-01-01T12:00:00.000Z",
  "simulationStatus": {
    "isRunning": true,
    "busCount": 3,
    "routeCount": 2
  }
}
```

### GET /tracking/route/:routeId
Get buses for a specific route.

**Parameters:**
- `routeId` (string): Route ID to filter buses

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "bus-001",
      "routeId": "1",
      "routeNumber": "R1",
      "currentLocation": {...},
      "nextStopId": "2",
      "estimatedArrival": "2024-01-01T12:03:00.000Z",
      "capacity": 40,
      "currentOccupancy": 22,
      "speed": 25,
      "direction": "forward",
      "status": "in_service"
    }
  ],
  "count": 2,
  "routeId": "1"
}
```

### GET /tracking/bus/:busId
Get specific bus location and details.

**Parameters:**
- `busId` (string): Bus ID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "bus-001",
    "routeId": "1",
    "routeNumber": "R1",
    "currentLocation": {
      "latitude": 30.7350,
      "longitude": 76.7820,
      "timestamp": "2024-01-01T12:00:00.000Z"
    },
    "nextStopId": "2",
    "estimatedArrival": "2024-01-01T12:03:00.000Z",
    "capacity": 40,
    "currentOccupancy": 22,
    "speed": 25,
    "direction": "forward",
    "status": "in_service"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Bus not found"
}
```

### GET /tracking/stop/:stopId/arrivals
Get estimated arrivals for a specific bus stop.

**Parameters:**
- `stopId` (string): Bus stop ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "busId": "bus-001",
      "routeNumber": "R1",
      "estimatedArrival": "2024-01-01T12:03:00.000Z",
      "currentOccupancy": 22,
      "capacity": 40,
      "occupancyLevel": "medium"
    }
  ],
  "stopId": "2",
  "count": 1
}
```

**Occupancy Levels:**
- `low`: < 50% capacity
- `medium`: 50-80% capacity  
- `high`: > 80% capacity

### POST /tracking/update/:busId
Update bus location (for GPS devices).

**Parameters:**
- `busId` (string): Bus ID to update

**Request Body:**
```json
{
  "latitude": 30.7355,
  "longitude": 76.7825,
  "speed": 27,
  "occupancy": 25
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bus location updated successfully",
  "data": {
    "id": "bus-001",
    "currentLocation": {
      "latitude": 30.7355,
      "longitude": 76.7825,
      "timestamp": "2024-01-01T12:01:00.000Z"
    },
    "speed": 27,
    "currentOccupancy": 25
  }
}
```

## ⏰ Schedules API

### GET /schedules
Get all bus schedules.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "schedule-1",
      "routeId": "1",
      "routeNumber": "R1",
      "weekdays": {
        "firstBus": "06:00",
        "lastBus": "22:00",
        "frequency": 15,
        "peakHourFrequency": 10,
        "peakHours": [
          { "start": "08:00", "end": "10:00" },
          { "start": "17:00", "end": "19:00" }
        ]
      },
      "weekends": {
        "firstBus": "07:00",
        "lastBus": "21:00",
        "frequency": 20,
        "peakHourFrequency": 15,
        "peakHours": [...]
      }
    }
  ],
  "count": 2
}
```

### GET /schedules/route/:routeId
Get schedule for specific route.

**Parameters:**
- `routeId` (string): Route ID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "schedule-1",
    "routeId": "1",
    "routeNumber": "R1",
    "weekdays": {...},
    "weekends": {...},
    "specialDays": {
      "holidays": {
        "firstBus": "08:00",
        "lastBus": "20:00",
        "frequency": 30
      }
    }
  }
}
```

### GET /schedules/departures/:routeId/:stopId
Get next departures for a specific stop on a route.

**Parameters:**
- `routeId` (string): Route ID
- `stopId` (string): Stop ID

**Response:**
```json
{
  "success": true,
  "data": {
    "routeId": "1",
    "stopId": "2",
    "nextDepartures": [
      {
        "time": "12:05",
        "estimatedArrival": "2024-01-01T12:05:00.000Z",
        "minutesFromNow": 5,
        "isPeakHour": false
      },
      {
        "time": "12:20",
        "estimatedArrival": "2024-01-01T12:20:00.000Z",
        "minutesFromNow": 20,
        "isPeakHour": false
      }
    ],
    "currentSchedule": {
      "frequency": 15,
      "isPeakHour": false
    }
  }
}
```

### GET /schedules/status/:routeId
Get current service status for a route.

**Parameters:**
- `routeId` (string): Route ID

**Response:**
```json
{
  "success": true,
  "data": {
    "routeId": "1",
    "isActive": true,
    "currentTime": "12:00",
    "serviceHours": {
      "firstBus": "06:00",
      "lastBus": "22:00"
    },
    "isPeakHour": false,
    "currentFrequency": 15
  }
}
```

## 🏥 Health Check

### GET /health
Check API server status.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "message": "Transport Tracker API is running"
}
```

## 📊 Response Codes

| Code | Status | Description |
|------|--------|-------------|
| 200  | OK     | Request successful |
| 201  | Created | Resource created successfully |
| 400  | Bad Request | Invalid request parameters |
| 404  | Not Found | Resource not found |
| 500  | Internal Server Error | Server error occurred |

## 🔒 Error Handling

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Optional error details"
}
```

## 📡 Low-Bandwidth Optimizations

### Caching Headers
All responses include appropriate cache headers:
- `Cache-Control: max-age=30` for real-time data
- `Cache-Control: max-age=3600` for static data

### Compression
- All responses are gzip compressed
- Payload sizes optimized for mobile networks
- Minimal JSON structure with only essential fields

### Rate Limiting
- Real-time endpoints: 2 requests per second
- Static endpoints: 10 requests per minute
- Burst allowance: 5 requests

## 🧪 Testing Endpoints

### Development URLs
```bash
# Health check
curl http://localhost:3000/api/health

# Get all routes
curl http://localhost:3000/api/buses

# Get real-time tracking
curl http://localhost:3000/api/tracking

# Get route-specific buses
curl http://localhost:3000/api/tracking/route/1

# Get stop arrivals
curl http://localhost:3000/api/tracking/stop/2/arrivals
```

### Example Integration

```javascript
// JavaScript example
async function getBusArrivals(stopId) {
  try {
    const response = await fetch(`/api/tracking/stop/${stopId}/arrivals`);
    const data = await response.json();
    
    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Failed to fetch arrivals:', error);
    return [];
  }
}
```

## 🔄 Real-time Updates

The API supports real-time updates through:
- **Polling**: Recommended 30-second intervals
- **GPS Updates**: Buses update location every 5 seconds
- **Simulation**: Automatic movement simulation for testing

For production deployments, consider implementing WebSocket connections for true real-time updates with lower bandwidth usage.

## 📝 Changelog

### v1.0.0 (Current)
- Initial MVP release
- Basic CRUD operations for routes
- Real-time GPS tracking
- Schedule management
- Low-bandwidth optimizations

---

For additional support or feature requests, please refer to the main README.md file.
