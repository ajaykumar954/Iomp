// Transport Tracker JavaScript - Optimized for low-bandwidth
class TransportTracker {
    constructor() {
        this.baseUrl = window.location.origin;
        this.apiBase = `${this.baseUrl}/api`;
        this.selectedRoute = null;
        this.updateInterval = null;
        this.isOnline = navigator.onLine;
        
        this.init();
        this.setupEventListeners();
    }

    async init() {
        console.log('🚌 Transport Tracker initializing...');
        this.updateStatus('Loading...', 'loading');
        
        try {
            await this.loadRoutes();
            this.updateStatus('Online', 'online');
            this.hideLoading();
        } catch (error) {
            console.error('Failed to initialize:', error);
            this.updateStatus('Offline', 'offline');
            this.showError();
            this.hideLoading();
        }
    }

    setupEventListeners() {
        // Network status
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateStatus('Online', 'online');
            this.hideError();
            this.refreshData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateStatus('Offline', 'offline');
            this.showError();
        });

        // Auto-refresh every 30 seconds for real-time updates
        this.startAutoRefresh();
    }

    async loadRoutes() {
        try {
            const response = await this.fetchWithTimeout(`${this.apiBase}/buses`);
            const data = await response.json();
            
            if (data.success) {
                this.renderRoutes(data.data);
            } else {
                throw new Error('Failed to load routes');
            }
        } catch (error) {
            throw new Error(`Routes loading failed: ${error.message}`);
        }
    }

    renderRoutes(routes) {
        const container = document.getElementById('routeCards');
        container.innerHTML = '';
        
        routes.forEach(route => {
            const card = document.createElement('div');
            card.className = 'route-card';
            card.onclick = () => this.selectRoute(route);
            
            card.innerHTML = `
                <div class="route-number">${route.routeNumber}</div>
                <div class="route-name">${route.name}</div>
                <div class="route-status">
                    <span>●</span> ${route.isActive ? 'Active' : 'Inactive'}
                </div>
            `;
            
            container.appendChild(card);
        });
    }

    async selectRoute(route) {
        // Update UI
        document.querySelectorAll('.route-card').forEach(card => {
            card.classList.remove('active');
        });
        event.target.closest('.route-card').classList.add('active');
        
        this.selectedRoute = route;
        document.getElementById('activeRouteName').textContent = `${route.routeNumber}: ${route.name}`;
        document.getElementById('activeRouteSection').style.display = 'block';
        
        // Load route data
        await this.loadRouteData(route.id);
    }

    async loadRouteData(routeId) {
        try {
            // Load buses for this route
            const [busesResponse, scheduleResponse] = await Promise.all([
                this.fetchWithTimeout(`${this.apiBase}/tracking/route/${routeId}`),
                this.fetchWithTimeout(`${this.apiBase}/schedules/route/${routeId}`)
            ]);
            
            const busesData = await busesResponse.json();
            const scheduleData = await scheduleResponse.json();
            
            if (busesData.success) {
                this.renderBuses(busesData.data);
                this.renderStops(this.selectedRoute.stops, busesData.data);
            }
            
            this.updateLastUpdate();
        } catch (error) {
            console.error('Failed to load route data:', error);
            this.showError();
        }
    }

    renderStops(stops, buses) {
        const container = document.getElementById('stopsContainer');
        container.innerHTML = '<h3>Bus Stops</h3>';
        
        stops.forEach(stop => {
            const stopDiv = document.createElement('div');
            stopDiv.className = 'bus-stop';
            
            // Find next bus for this stop
            const nextBus = this.findNextBusForStop(stop.id, buses);
            const arrivalInfo = nextBus ? this.formatArrivalTime(nextBus.estimatedArrival) : 'No buses scheduled';
            
            stopDiv.innerHTML = `
                <div class="stop-info">
                    <h4>${stop.name}</h4>
                    <div class="stop-arrivals">Stop ID: ${stop.id}</div>
                </div>
                <div class="next-arrival">
                    <div class="arrival-time">${arrivalInfo.time}</div>
                    <div class="arrival-mins">${arrivalInfo.mins}</div>
                </div>
            `;
            
            container.appendChild(stopDiv);
        });
    }

    renderBuses(buses) {
        const container = document.getElementById('busesContainer');
        container.innerHTML = '';
        
        if (buses.length === 0) {
            container.innerHTML = '<p>No active buses on this route</p>';
            return;
        }
        
        buses.forEach(bus => {
            const busDiv = document.createElement('div');
            busDiv.className = 'bus-card';
            
            const occupancyPercent = (bus.currentOccupancy / bus.capacity) * 100;
            const occupancyLevel = occupancyPercent > 80 ? 'high' : 
                                  occupancyPercent > 50 ? 'medium' : 'low';
            
            busDiv.innerHTML = `
                <div class="bus-header">
                    <div class="bus-id">${bus.id}</div>
                    <div class="bus-status ${bus.status.replace('_', '-')}">${this.formatStatus(bus.status)}</div>
                </div>
                <div class="bus-info">
                    <div class="bus-info-item">
                        <span>Speed:</span>
                        <span>${bus.speed} km/h</span>
                    </div>
                    <div class="bus-info-item">
                        <span>Next Stop:</span>
                        <span>Stop ${bus.nextStopId}</span>
                    </div>
                    <div class="bus-info-item">
                        <span>ETA:</span>
                        <span>${this.formatArrivalTime(bus.estimatedArrival).mins}</span>
                    </div>
                    <div class="bus-info-item">
                        <span>Occupancy:</span>
                        <span>${bus.currentOccupancy}/${bus.capacity}</span>
                    </div>
                </div>
                <div class="occupancy-bar">
                    <div class="occupancy-fill ${occupancyLevel}" style="width: ${occupancyPercent}%"></div>
                </div>
            `;
            
            container.appendChild(busDiv);
        });
    }

    findNextBusForStop(stopId, buses) {
        const busesForStop = buses.filter(bus => bus.nextStopId === stopId);
        if (busesForStop.length === 0) return null;
        
        // Return the bus with earliest arrival
        return busesForStop.sort((a, b) => 
            new Date(a.estimatedArrival) - new Date(b.estimatedArrival)
        )[0];
    }

    formatArrivalTime(arrivalTime) {
        if (!arrivalTime) return { time: '--:--', mins: 'No schedule' };
        
        const arrival = new Date(arrivalTime);
        const now = new Date();
        const diffMinutes = Math.round((arrival - now) / (60 * 1000));
        
        if (diffMinutes < 1) {
            return { time: 'Now', mins: 'Arriving' };
        } else if (diffMinutes === 1) {
            return { time: '1 min', mins: '1 minute' };
        } else if (diffMinutes < 60) {
            return { time: `${diffMinutes} min`, mins: `${diffMinutes} minutes` };
        } else {
            return { 
                time: arrival.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                mins: `${Math.round(diffMinutes / 60)}h ${diffMinutes % 60}m`
            };
        }
    }

    formatStatus(status) {
        return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    async refreshData() {
        if (!this.selectedRoute || !this.isOnline) return;
        
        const refreshBtn = document.getElementById('refreshBtn');
        refreshBtn.style.transform = 'rotate(360deg)';
        
        setTimeout(() => {
            refreshBtn.style.transform = 'rotate(0deg)';
        }, 500);
        
        await this.loadRouteData(this.selectedRoute.id);
    }

    startAutoRefresh() {
        // Refresh every 30 seconds
        this.updateInterval = setInterval(() => {
            if (this.selectedRoute && this.isOnline) {
                this.refreshData();
            }
        }, 30000);
    }

    updateStatus(text, status) {
        const statusText = document.getElementById('statusText');
        const statusDot = document.getElementById('statusDot');
        
        statusText.textContent = text;
        statusDot.className = `status-dot ${status}`;
    }

    updateLastUpdate() {
        const now = new Date();
        document.getElementById('lastUpdate').textContent = 
            `Last updated: ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    }

    showError() {
        document.getElementById('errorMessage').style.display = 'block';
    }

    hideError() {
        document.getElementById('errorMessage').style.display = 'none';
    }

    showLoading() {
        document.getElementById('loadingOverlay').style.display = 'flex';
    }

    hideLoading() {
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    // Low-bandwidth optimized fetch with timeout
    async fetchWithTimeout(url, options = {}, timeout = 10000) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
                // Optimize for low-bandwidth
                headers: {
                    'Accept-Encoding': 'gzip, deflate',
                    'Cache-Control': 'max-age=30',
                    ...options.headers
                }
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }
}

// Global refresh function for the refresh button
function refreshData() {
    if (window.tracker) {
        window.tracker.refreshData();
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.tracker = new TransportTracker();
});

// Service Worker registration for PWA (optional for MVP)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered: ', registration))
            .catch(registrationError => console.log('SW registration failed: ', registrationError));
    });
}
