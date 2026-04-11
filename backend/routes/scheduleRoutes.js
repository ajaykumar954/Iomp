const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// Mock schedule data
let schedules = [
  {
    id: 'schedule-1',
    routeId: '1',
    routeNumber: 'R1',
    weekdays: {
      firstBus: '06:00',
      lastBus: '22:00',
      frequency: 15, // minutes
      peakHourFrequency: 10, // minutes during peak hours
      peakHours: [
        { start: '08:00', end: '10:00' },
        { start: '17:00', end: '19:00' }
      ]
    },
    weekends: {
      firstBus: '07:00',
      lastBus: '21:00',
      frequency: 20,
      peakHourFrequency: 15,
      peakHours: [
        { start: '09:00', end: '11:00' },
        { start: '18:00', end: '20:00' }
      ]
    },
    specialDays: {
      holidays: {
        firstBus: '08:00',
        lastBus: '20:00',
        frequency: 30
      }
    }
  },
  {
    id: 'schedule-2',
    routeId: '2',
    routeNumber: 'R2',
    weekdays: {
      firstBus: '06:30',
      lastBus: '21:30',
      frequency: 20,
      peakHourFrequency: 12,
      peakHours: [
        { start: '08:00', end: '10:00' },
        { start: '17:30', end: '19:30' }
      ]
    },
    weekends: {
      firstBus: '07:30',
      lastBus: '20:30',
      frequency: 25,
      peakHourFrequency: 20,
      peakHours: [
        { start: '09:00', end: '11:00' }
      ]
    },
    specialDays: {
      holidays: {
        firstBus: '08:00',
        lastBus: '19:00',
        frequency: 35
      }
    }
  },
  {
  id: 'schedule-3',
  routeId: '3',
  routeNumber: 'R3',
  weekdays: {
    firstBus: '06:00',
    lastBus: '22:00',
    frequency: 20,
    peakHourFrequency: 12,
    peakHours: [
      { start: '08:00', end: '10:00' },
      { start: '17:00', end: '19:00' }
    ]
  },
  weekends: {
    firstBus: '07:00',
    lastBus: '21:00',
    frequency: 25,
    peakHourFrequency: 15,
    peakHours: [
      { start: '09:00', end: '11:00' }
    ]
  },
  specialDays: {
    holidays: {
      firstBus: '08:00',
      lastBus: '20:00',
      frequency: 30
    }
  }
}
];

// Helper function to check if current time is peak hour
function isPeakHour(schedule, isWeekend = false) {
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
  const peakHours = isWeekend ? schedule.weekends.peakHours : schedule.weekdays.peakHours;
  
  return peakHours.some(peak => {
    return currentTime >= peak.start && currentTime <= peak.end;
  });
}

// Helper function to generate next departures
function generateNextDepartures(schedule, stopIndex = 0) {
  const now = new Date();
  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const scheduleType = isWeekend ? schedule.weekends : schedule.weekdays;
  const isPeak = isPeakHour(schedule, isWeekend);
  const frequency = isPeak ? scheduleType.peakHourFrequency : scheduleType.frequency;
  
  const departures = [];
  let currentTime = new Date(now);
  
  // Round to next frequency interval
  const minutes = currentTime.getMinutes();
  const remainder = minutes % frequency;
  if (remainder > 0) {
    currentTime.setMinutes(minutes + (frequency - remainder));
  }
  currentTime.setSeconds(0);
  
  // Generate next 5 departures
  for (let i = 0; i < 5; i++) {
    // Add travel time based on stop position (assuming 2 minutes between stops)
    const departureTime = new Date(currentTime.getTime() + (stopIndex * 2 * 60 * 1000));
    
    departures.push({
      time: departureTime.toTimeString().slice(0, 5),
      estimatedArrival: departureTime.toISOString(),
      minutesFromNow: Math.round((departureTime - now) / (60 * 1000)),
      isPeakHour: isPeak
    });
    
    currentTime.setMinutes(currentTime.getMinutes() + frequency);
  }
  
  return departures;
}

// GET /api/schedules - Get all schedules
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: schedules,
    count: schedules.length
  });
});

// GET /api/schedules/route/:routeId - Get schedule for specific route
router.get('/route/:routeId', (req, res) => {
  const schedule = schedules.find(s => s.routeId === req.params.routeId);
  
  if (!schedule) {
    return res.status(404).json({
      success: false,
      message: 'Schedule not found for this route'
    });
  }
  
  res.json({
    success: true,
    data: schedule
  });
});

// GET /api/schedules/departures/:routeId/:stopId - Get next departures for a specific stop
router.get('/departures/:routeId/:stopId', (req, res) => {
  const { routeId, stopId } = req.params;
  const schedule = schedules.find(s => s.routeId === routeId);
  
  if (!schedule) {
    return res.status(404).json({
      success: false,
      message: 'Schedule not found for this route'
    });
  }
  
  // For this MVP, we'll assume stop index based on stopId
  // In production, you'd fetch this from your routes data
  const stopIndex = parseInt(stopId) - 1 || 0;
  
  const nextDepartures = generateNextDepartures(schedule, stopIndex);
  
  res.json({
    success: true,
    data: {
      routeId,
      stopId,
      nextDepartures,
      currentSchedule: {
        frequency: isPeakHour(schedule) ? 
          (new Date().getDay() === 0 || new Date().getDay() === 6 ? 
            schedule.weekends.peakHourFrequency : 
            schedule.weekdays.peakHourFrequency) :
          (new Date().getDay() === 0 || new Date().getDay() === 6 ? 
            schedule.weekends.frequency : 
            schedule.weekdays.frequency),
        isPeakHour: isPeakHour(schedule)
      }
    }
  });
});

// GET /api/schedules/status/:routeId - Get current service status
router.get('/status/:routeId', (req, res) => {
  const schedule = schedules.find(s => s.routeId === req.params.routeId);
  
  if (!schedule) {
    return res.status(404).json({
      success: false,
      message: 'Schedule not found for this route'
    });
  }
  
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);
  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const scheduleType = isWeekend ? schedule.weekends : schedule.weekdays;
  
  const isActive = currentTime >= scheduleType.firstBus && currentTime <= scheduleType.lastBus;
  
  res.json({
    success: true,
    data: {
      routeId: req.params.routeId,
      isActive,
      currentTime,
      serviceHours: {
        firstBus: scheduleType.firstBus,
        lastBus: scheduleType.lastBus
      },
      isPeakHour: isPeakHour(schedule, isWeekend),
      currentFrequency: isPeakHour(schedule, isWeekend) ? 
        scheduleType.peakHourFrequency : 
        scheduleType.frequency
    }
  });
});

module.exports = router;
