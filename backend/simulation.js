// GPS Tracking Simulation for Transport Tracker MVP
const { v4: uuidv4 } = require('uuid');

class GPSSimulation {
    constructor() {
        this.isRunning = false;
        this.simulationInterval = null;
        this.routes = this.getSimulationRoutes();
        this.buses = this.initializeBuses();
    }

    getSimulationRoutes() {
        return [
            {
                id: '1',
                routeNumber: 'R1',
                stops: [
                    { id: '1', name: 'City Center', latitude: 30.7333, longitude: 76.7794 },
                    { id: '2', name: 'Mall Road', latitude: 30.7400, longitude: 76.7850 },
                    { id: '3', name: 'University', latitude: 30.7500, longitude: 76.7900 },
                    { id: '4', name: 'Hospital', latitude: 30.7600, longitude: 76.7950 },
                    { id: '5', name: 'Railway Station', latitude: 30.7700, longitude: 76.8000 }
                ]
            },
            {
                id: '2',
                routeNumber: 'R2',
                stops: [
                    { id: '6', name: 'Main Market', latitude: 30.7200, longitude: 76.7700 },
                    { id: '7', name: 'Bus Stand', latitude: 30.7300, longitude: 76.7750 },
                    { id: '8', name: 'IT Park Gate', latitude: 30.7450, longitude: 76.7880 },
                    { id: '9', name: 'IT Park Center', latitude: 30.7480, longitude: 76.7920 }
                ]
            }
        ];
    }

    initializeBuses() {
        return [
            {
                id: 'bus-001',
                routeId: '1',
                routeNumber: 'R1',
                currentStopIndex: 0,
                direction: 1, // 1 for forward, -1 for backward
                progress: 0, // 0 to 1 between current and next stop
                speed: 25,
                capacity: 40,
                currentOccupancy: this.randomBetween(15, 35),
                status: 'in_service'
            },
            {
                id: 'bus-002',
                routeId: '1',
                routeNumber: 'R1',
                currentStopIndex: 3,
                direction: 1,
                progress: 0.7,
                speed: 20,
                capacity: 40,
                currentOccupancy: this.randomBetween(20, 38),
                status: 'in_service'
            },
            {
                id: 'bus-003',
                routeId: '2',
                routeNumber: 'R2',
                currentStopIndex: 1,
                direction: 1,
                progress: 0.3,
                speed: 30,
                capacity: 35,
                currentOccupancy: this.randomBetween(10, 25),
                status: 'in_service'
            }
        ];
    }

    start() {
        if (this.isRunning) {
            console.log('📡 GPS Simulation is already running');
            return;
        }

        console.log('🚀 Starting GPS Simulation...');
        this.isRunning = true;
        
        // Update bus positions every 5 seconds
        this.simulationInterval = setInterval(() => {
            this.updateBusPositions();
        }, 5000);
        
        console.log('📡 GPS Simulation started - updating every 5 seconds');
    }

    stop() {
        if (!this.isRunning) {
            console.log('📡 GPS Simulation is not running');
            return;
        }

        console.log('⏹️  Stopping GPS Simulation...');
        this.isRunning = false;
        
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
        
        console.log('📡 GPS Simulation stopped');
    }

    updateBusPositions() {
        this.buses.forEach(bus => {
            this.simulateBusMovement(bus);
        });
        
        // Log current positions for debugging
        console.log(`📍 Updated ${this.buses.length} bus positions at ${new Date().toTimeString().slice(0, 8)}`);
    }

    simulateBusMovement(bus) {
        const route = this.routes.find(r => r.id === bus.routeId);
        if (!route) return;

        const stops = route.stops;
        const speedKmh = bus.speed;
        const speedMps = speedKmh * (1000/3600); // Convert km/h to m/s
        const updateInterval = 5; // seconds
        const distancePerUpdate = speedMps * updateInterval; // meters

        // Calculate average distance between stops (rough estimate)
        const avgStopDistance = 1000; // Assume 1km between stops on average
        const progressIncrement = distancePerUpdate / avgStopDistance;

        // Update progress
        bus.progress += progressIncrement;

        // Check if bus has reached next stop
        if (bus.progress >= 1.0) {
            bus.progress = 0;
            bus.currentStopIndex += bus.direction;

            // Handle route boundaries
            if (bus.currentStopIndex >= stops.length - 1) {
                bus.currentStopIndex = stops.length - 1;
                bus.direction = -1; // Reverse direction
            } else if (bus.currentStopIndex <= 0) {
                bus.currentStopIndex = 0;
                bus.direction = 1; // Forward direction
            }

            // Simulate passenger boarding/alighting at stops
            this.simulatePassengerActivity(bus);
        }

        // Update current location based on interpolation between stops
        const currentStop = stops[bus.currentStopIndex];
        const nextStopIndex = bus.currentStopIndex + bus.direction;
        
        if (nextStopIndex >= 0 && nextStopIndex < stops.length) {
            const nextStop = stops[nextStopIndex];
            bus.currentLocation = this.interpolatePosition(currentStop, nextStop, bus.progress);
            bus.nextStopId = nextStop.id;
            
            // Estimate arrival time (remaining distance / speed)
            const remainingDistance = (1 - bus.progress) * avgStopDistance;
            const remainingTimeSeconds = remainingDistance / speedMps;
            bus.estimatedArrival = new Date(Date.now() + remainingTimeSeconds * 1000).toISOString();
        } else {
            bus.currentLocation = {
                latitude: currentStop.latitude,
                longitude: currentStop.longitude,
                timestamp: new Date().toISOString()
            };
        }

        // Add some random variation to speed
        bus.speed = Math.max(15, Math.min(35, speedKmh + this.randomBetween(-2, 2)));
        
        // Update timestamp
        bus.currentLocation.timestamp = new Date().toISOString();
    }

    simulatePassengerActivity(bus) {
        // Simulate passengers getting on/off at stops
        const change = this.randomBetween(-8, 12);
        bus.currentOccupancy = Math.max(0, Math.min(bus.capacity, bus.currentOccupancy + change));
    }

    interpolatePosition(stop1, stop2, progress) {
        // Linear interpolation between two GPS coordinates
        const lat1 = stop1.latitude;
        const lon1 = stop1.longitude;
        const lat2 = stop2.latitude;
        const lon2 = stop2.longitude;

        const lat = lat1 + (lat2 - lat1) * progress;
        const lon = lon1 + (lon2 - lon1) * progress;

        // Add small random variations to simulate GPS noise
        const latNoise = this.randomBetween(-0.0001, 0.0001);
        const lonNoise = this.randomBetween(-0.0001, 0.0001);

        return {
            latitude: lat + latNoise,
            longitude: lon + lonNoise,
            timestamp: new Date().toISOString()
        };
    }

    randomBetween(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // Method to get current bus data (called by tracking API)
    getBusData() {
        return this.buses.map(bus => ({
            ...bus,
            currentLocation: {
                ...bus.currentLocation,
                timestamp: new Date().toISOString()
            }
        }));
    }

    // Method to get specific bus data
    getBusById(busId) {
        const bus = this.buses.find(b => b.id === busId);
        if (bus) {
            return {
                ...bus,
                currentLocation: {
                    ...bus.currentLocation,
                    timestamp: new Date().toISOString()
                }
            };
        }
        return null;
    }

    // Method to get buses for specific route
    getBusesByRoute(routeId) {
        return this.buses
            .filter(bus => bus.routeId === routeId)
            .map(bus => ({
                ...bus,
                currentLocation: {
                    ...bus.currentLocation,
                    timestamp: new Date().toISOString()
                }
            }));
    }

    // Add a new bus to simulation (for testing)
    addBus(routeId, busConfig = {}) {
        const route = this.routes.find(r => r.id === routeId);
        if (!route) {
            throw new Error(`Route ${routeId} not found`);
        }

        const newBus = {
            id: busConfig.id || `bus-${uuidv4().slice(0, 8)}`,
            routeId,
            routeNumber: route.routeNumber,
            currentStopIndex: busConfig.currentStopIndex || 0,
            direction: busConfig.direction || 1,
            progress: busConfig.progress || 0,
            speed: busConfig.speed || this.randomBetween(20, 30),
            capacity: busConfig.capacity || 40,
            currentOccupancy: busConfig.currentOccupancy || this.randomBetween(5, 20),
            status: busConfig.status || 'in_service'
        };

        // Set initial location
        const currentStop = route.stops[newBus.currentStopIndex];
        newBus.currentLocation = {
            latitude: currentStop.latitude,
            longitude: currentStop.longitude,
            timestamp: new Date().toISOString()
        };
        newBus.nextStopId = route.stops[newBus.currentStopIndex + newBus.direction]?.id || currentStop.id;

        this.buses.push(newBus);
        console.log(`➕ Added new bus ${newBus.id} to route ${routeId}`);
        return newBus;
    }

    // Remove bus from simulation
    removeBus(busId) {
        const index = this.buses.findIndex(b => b.id === busId);
        if (index !== -1) {
            const removedBus = this.buses.splice(index, 1)[0];
            console.log(`➖ Removed bus ${busId} from simulation`);
            return removedBus;
        }
        return null;
    }

    // Get simulation status
    getStatus() {
        return {
            isRunning: this.isRunning,
            busCount: this.buses.length,
            routeCount: this.routes.length,
            lastUpdate: new Date().toISOString()
        };
    }
}

// Export singleton instance
const gpsSimulation = new GPSSimulation();

module.exports = gpsSimulation;
