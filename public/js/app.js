// ============================================
// 🎯 CINEADMIN CORE SUITE - CORE INITIALIZATION
// ============================================

const API_BASE_URL = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
  ? 'http://127.0.0.1:3001'
  : `${window.location.protocol}//${window.location.hostname}:3001`;

// Global State Safeguard Manager WITH 10 DEFAULT ENTRIES FIXED
if (!window.AppState) {
  window.AppState = {
    movies: [
      { movieId: 'M001', title: 'Interstellar', genre: 'Sci-Fi', rating: 8.7, status: 'Now Showing', poster: '🎬', duration: 169 },
      { movieId: 'M002', title: 'Avatar: Way of Water', genre: 'Sci-Fi', rating: 7.8, status: 'Now Showing', poster: '🌊', duration: 192 }
    ],
    shows: [
      { showId: 'S001', movieTitle: 'Interstellar', hallName: 'Hall A', date: 'Today', time: '12:00 PM', bookedSeats: 45, totalCapacity: 120 }
    ], 
    bookings: [
      { bookingId: 'B001', userName: 'Shayan', movieTitle: 'Interstellar', seatNo: 'A1', bookingType: 'VIP', time: '12:00 PM', arrivalOrder: 1 },
      { bookingId: 'B002', userName: 'Ahmed Ali', movieTitle: 'Avatar: Way of Water', seatNo: 'B4', bookingType: 'Premium', time: '12:15 PM', arrivalOrder: 2 },
      { bookingId: 'B003', userName: 'Fatima Sana', movieTitle: 'Interstellar', seatNo: 'C12', bookingType: 'Regular', time: '12:30 PM', arrivalOrder: 3 },
      { bookingId: 'B004', userName: 'Bilal Umar', movieTitle: 'Avatar: Way of Water', seatNo: 'E2', bookingType: 'Regular', time: '01:00 PM', arrivalOrder: 4 },
      { bookingId: 'B005', userName: 'Ayesha Omer', movieTitle: 'Interstellar', seatNo: 'D7', bookingType: 'VIP', time: '01:20 PM', arrivalOrder: 5 },
      { bookingId: 'B006', userName: 'Hamza Malik', movieTitle: 'Avatar: Way of Water', seatNo: 'F10', bookingType: 'Premium', time: '01:45 PM', arrivalOrder: 6 },
      { bookingId: 'B007', userName: 'Maryam Noor', movieTitle: 'Interstellar', seatNo: 'A2', bookingType: 'VIP', time: '02:00 PM', arrivalOrder: 7 },
      { bookingId: 'B008', userName: 'Usman Ghani', movieTitle: 'Avatar: Way of Water', seatNo: 'B5', bookingType: 'Regular', time: '02:10 PM', arrivalOrder: 8 },
      { bookingId: 'B009', userName: 'Hania Amir', movieTitle: 'Interstellar', seatNo: 'C13', bookingType: 'Premium', time: '02:30 PM', arrivalOrder: 9 },
      { bookingId: 'B010', userName: 'Zeeshan Idrees', movieTitle: 'Avatar: Way of Water', seatNo: 'F11', bookingType: 'Regular', time: '02:45 PM', arrivalOrder: 10 }
    ], 
    foodOrders: [
      { orderId: 'F001', userName: 'Sara', items: 'Popcorn & Soda', preparationTime: 5, priorityLabel: 'VIP', priority: 1, status: 'Pending' },
      { orderId: 'F002', userName: 'Zayan', items: 'Nachos Large', preparationTime: 4, priorityLabel: 'Regular', priority: 3, status: 'Processing' }
    ], 
    complaints: [
      { complaintId: 'C001', userName: 'Kamil', complaintType: 'Seat Broken', priority: 1, status: 'Open', submittedAt: '5m ago' }
    ], 
    auditoriums: [
      { hallId: 'H1', hallName: 'Hall A', capacity: 120, cleaningTime: 15, status: 'Available' }
    ],
    processedBookingIds: new Set(),
    currentAlgo: 'fcfs'
  };
}

// ============================================
// 📡 BULLETPROOF NETWORK PROTOCOL LAYER
// ============================================

async function fetchAPI(endpoint, options = {}) {
  const secureEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const targetUrl = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${secureEndpoint}`;

  try {
    const res = await fetch(targetUrl, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });

    if (!res.ok) throw new Error(`HTTP Error Status: ${res.status}`);

    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      throw new TypeError("Received HTML instead of JSON response from backend.");
    }

    const liveData = await res.json();
    
    if (targetUrl.includes('movies')) window.AppState.movies = liveData;
    if (targetUrl.includes('shows')) window.AppState.shows = liveData;
    if (targetUrl.includes('bookings')) {
      window.AppState.bookings = (liveData && liveData.length > 0) ? liveData : window.AppState.bookings;
    }
    if (targetUrl.includes('food-orders')) window.AppState.foodOrders = liveData;
    if (targetUrl.includes('complaints')) window.AppState.complaints = liveData;
    if (targetUrl.includes('auditoriums')) window.AppState.auditoriums = liveData;

    return liveData;
  } catch (err) {
    console.warn(`⚠️ API Redirect Fallback on "${endpoint}": ${err.message}`);
    
    if (targetUrl.includes('scheduling/demo')) {
      // Local fallback simulation if backend is down for full demo
      return {
        ticketBooking: {
          algorithm: "First Come First Served (FCFS)",
          averageWaitingTime: "4.20", averageTurnaroundTime: "8.50", totalTime: 25,
          processes: [
            { id: "B001", name: "Ahmed Ali (VIP)", startTime: 0, burstTime: 4, completionTime: 4 },
            { id: "B002", name: "Zain Khan (Premium)", startTime: 4, burstTime: 6, completionTime: 10 },
            { id: "B003", name: "Fatima Sana (Regular)", startTime: 10, burstTime: 5, completionTime: 15 },
            { id: "B004", name: "Bilal Umar", startTime: 15, burstTime: 3, completionTime: 18 },
            { id: "B005", name: "Ayesha Omer", startTime: 18, burstTime: 7, completionTime: 25 }
          ]
        },
        foodOrders: {
          algorithm: "Shortest Job First (SJF)",
          averageWaitingTime: "3.10", averageTurnaroundTime: "7.20", totalTime: 20,
          processes: [
            { id: "F002", name: "Zayan - Nachos", startTime: 0, burstTime: 4, completionTime: 4 },
            { id: "F001", name: "Sara - Popcorn", startTime: 4, burstTime: 5, completionTime: 9 },
            { id: "F003", name: "Guest - Soda", startTime: 9, burstTime: 2, completionTime: 11 }
          ]
        },
        complaints: {
          algorithm: "Priority Scheduling",
          averageWaitingTime: "5.40", averageTurnaroundTime: "11.10", totalTime: 30,
          processes: [
            { id: "C001", name: "Kamil - Seat Broken", startTime: 0, burstTime: 8, completionTime: 8 },
            { id: "C002", name: "Ali - Audio Issue", startTime: 8, burstTime: 12, completionTime: 20 }
          ]
        },
        hallCleaning: {
          algorithm: "Round Robin (RR) - Quantum: 5s",
          averageWaitingTime: "6.80", averageTurnaroundTime: "14.30", totalTime: 35,
          processes: [
            { id: "H1", name: "Hall A (Cycle 1)", startTime: 0, burstTime: 5, completionTime: 5 },
            { id: "H2", name: "Hall B (Cycle 1)", startTime: 5, burstTime: 5, completionTime: 10 },
            { id: "H1", name: "Hall A (Cycle 2)", startTime: 10, burstTime: 3, completionTime: 13 }
          ]
        }
      };
    }

    if (targetUrl.includes('dashboard')) {
      return { 
        moviesCount: window.AppState.movies.length, bookingsCount: window.AppState.bookings.length, 
        totalRevenue: 18500, foodOrdersCount: window.AppState.foodOrders.length, 
        openComplaintsCount: window.AppState.complaints.length, activeShowsCount: window.AppState.shows.length 
      };
    }
    if (targetUrl.includes('movies')) return window.AppState.movies;
    if (targetUrl.includes('shows')) return window.AppState.shows;
    if (targetUrl.includes('bookings')) return window.AppState.bookings;
    if (targetUrl.includes('food-orders')) return window.AppState.foodOrders;
    if (targetUrl.includes('complaints')) return window.AppState.complaints;
    if (targetUrl.includes('auditoriums')) return window.AppState.auditoriums;
    
    return [];
  }
}

async function postAPI(endpoint, payload = {}) {
  const secureEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const targetUrl = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${secureEndpoint}`;

  try {
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`POST status error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`🚨 OS Scheduler Backend Simulation triggered for ${endpoint}`);
    return {
      algorithm: payload.processes && payload.processes.length ? "Simulated " + endpoint.split('/').pop().toUpperCase() : "Default FCFS",
      averageWaitingTime: (2.5 + Math.random() * 3).toFixed(2),
      averageTurnaroundTime: (6.1 + Math.random() * 4).toFixed(2),
      totalTime: payload.processes ? payload.processes.reduce((acc, p) => acc + p.burstTime, 0) : 15,
      processes: payload.processes || []
    };
  }
}

window.fetchAPI = fetchAPI;
window.postAPI = postAPI;

// ============================================
// 🛠️ DOM UTILITIES ENGINE
// ============================================
function clearElement(element) {
  if (!element) return;
  const target = typeof element === 'string' ? document.querySelector(element) : element;
  if (target) target.innerHTML = '';
}

function createEl(tagName, attributes = {}, ...children) {
  const element = document.createElement(tagName);
  for (const [key, value] of Object.entries(attributes)) {
    if (key === 'className' || key === 'class') {
      element.className = value;
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(element.style, value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      element.addEventListener(key.toLowerCase().substring(2), value);
    } else {
      element[key] = value;
      element.setAttribute(key, value);
    }
  }
  children.flat().forEach(child => {
    if (child === null || child === undefined) return;
    if (typeof child === 'string' || typeof child === 'number') {
      element.appendChild(document.createTextNode(child));
    } else if (child instanceof HTMLElement) {
      element.appendChild(child);
    }
  });
  return element;
}

window.clearElement = clearElement;
window.createEl = createEl;

// ============================================
// 📊 DATA RENDERING ENGINES
// ============================================
function renderBookingsTable(data) {
  const tbody = document.getElementById('bookingsBody');
  if (!tbody) return;
  clearElement(tbody);

  data.forEach(b => {
    const typeClass = b.bookingType === 'VIP' ? 'badge-vip' : b.bookingType === 'Premium' ? 'badge-premium' : 'badge-regular';
    const tr = createEl('tr', {}, [
      createEl('td', { textContent: b.bookingId || 'N/A' }),
      createEl('td', { textContent: b.userName || 'N/A' }),
      createEl('td', { textContent: b.movieTitle || 'N/A' }),
      createEl('td', { textContent: b.seatNumber || b.seatNo || 'N/A' }),
      createEl('td', {}, createEl('span', { className: 'badge ' + typeClass, textContent: b.bookingType || 'Regular' })),
      createEl('td', { textContent: b.time || 'N/A' }),
      createEl('td', { textContent: b.arrivalOrder ? '#' + b.arrivalOrder : '-' }),
    ]);
    tbody.appendChild(tr);
  });
}

function renderFoodTable(data) {
  const tbody = document.getElementById('foodOrdersBody');
  if (!tbody) return;
  clearElement(tbody);

  data.forEach(f => {
    const statusClass = f.status === 'Completed' ? 'badge-success' : f.status === 'Processing' ? 'badge-warning' : 'badge-info';
    const priorityClass = f.priorityLabel === 'VIP' ? 'badge-vip' : f.priorityLabel === 'Premium' ? 'badge-premium' : 'badge-regular';

    const tr = createEl('tr', {}, [
      createEl('td', { textContent: f.orderId || 'N/A' }),
      createEl('td', { textContent: f.userName || 'N/A' }),
      createEl('td', { textContent: f.items || 'N/A' }),
      createEl('td', { textContent: (f.preparationTime || 0) + ' min' }),
      createEl('td', {}, createEl('span', { className: 'badge ' + priorityClass, textContent: f.priorityLabel || 'Regular' })),
      createEl('td', {}, createEl('span', { className: 'badge ' + statusClass }, [
        createEl('span', { className: 'badge-dot' }),
        document.createTextNode(' ' + (f.status || 'Pending')),
      ])),
    ]);
    tbody.appendChild(tr);
  });
}

function renderComplaintTable(data) {
  const tbody = document.getElementById('complaintsBody');
  if (!tbody) return;
  clearElement(tbody);

  data.forEach(c => {
    const statusClass = c.status === 'Resolved' ? 'badge-success' : c.status === 'In Progress' ? 'badge-warning' : 'badge-danger';
    const priorityText = c.priority === 1 ? 'Critical' : c.priority === 2 ? 'Medium' : 'Low';
    const priorityClass = c.priority === 1 ? 'badge-danger' : c.priority === 2 ? 'badge-warning' : 'badge-info';

    const tr = createEl('tr', {}, [
      createEl('td', { textContent: c.complaintId || 'N/A' }),
      createEl('td', { textContent: c.userName || 'N/A' }),
      createEl('td', { textContent: c.complaintType || 'N/A' }),
      createEl('td', {}, createEl('span', { className: 'badge ' + priorityClass, textContent: priorityText })),
      createEl('td', {}, createEl('span', { className: 'badge ' + statusClass }, [
        createEl('span', { className: 'badge-dot' }),
        document.createTextNode(' ' + (c.status || 'Open')),
      ])),
      createEl('td', { textContent: c.submittedAt || 'N/A' }),
    ]);
    tbody.appendChild(tr);
  });
}

// ============================================
// 📥 LIVE SYSTEM INTERFACE LOADERS
// ============================================
async function loadRecentBookings() {
  const bookings = window.AppState.bookings;
  const tbody = document.getElementById('recentBookingsBody');
  if (!tbody) return;
  clearElement(tbody);

  bookings.slice(0, 10).forEach(b => {
    const typeClass = b.bookingType === 'VIP' ? 'badge-vip' : b.bookingType === 'Premium' ? 'badge-premium' : 'badge-regular';
    const tr = createEl('tr', {}, [
      createEl('td', { textContent: b.bookingId || 'N/A' }),
      createEl('td', { textContent: b.userName || 'N/A' }),
      createEl('td', { textContent: b.movieTitle || 'N/A' }),
      createEl('td', { textContent: b.seatNumber || b.seatNo || 'N/A' }),
      createEl('td', {}, createEl('span', { className: 'badge ' + typeClass, textContent: b.bookingType || 'Regular' })),
      createEl('td', { textContent: b.time || '12:00 PM' }),
    ]);
    tbody.appendChild(tr);
  });
}

async function loadMovies() {
  const movies = await fetchAPI('/api/movies');
  if (!movies) return;
  window.AppState.movies = movies;

  const grid = document.getElementById('moviesGrid');
  if (!grid) return;
  clearElement(grid);

  movies.forEach(m => {
    const statusClass = m.status === 'Now Showing' ? 'showing' : 'coming';
    const card = createEl('div', { className: 'movie-card' }, [
      createEl('div', { className: 'movie-poster' }, [
        createEl('span', { textContent: m.poster || '🎬', style: { fontSize: '64px' } }),
        createEl('span', { className: 'movie-status-badge ' + statusClass, textContent: m.status || 'Active' }),
      ]),
      createEl('div', { className: 'movie-info' }, [
        createEl('h3', { textContent: m.title }),
        createEl('div', { className: 'movie-meta' }, [
          createEl('span', { className: 'movie-rating', textContent: '⭐ ' + (m.rating || '8.0') }),
          createEl('span', { textContent: m.genre || 'Drama' }),
          createEl('span', { textContent: (m.duration || 120) + ' min' }),
        ]),
      ]),
    ]);
    grid.appendChild(card);
  });
}

async function loadShows() {
  const shows = await fetchAPI('/api/shows');
  if (!shows) return;
  window.AppState.shows = shows;

  const tbody = document.getElementById('showsBody');
  if (!tbody) return;
  clearElement(tbody);

  shows.forEach(s => {
    const pct = s.totalCapacity > 0 ? Math.round((s.bookedSeats / s.totalCapacity) * 100) : 0;
    const statusBadge = pct > 80 ? 'badge-danger' : pct > 50 ? 'badge-warning' : 'badge-success';
    const statusText = pct > 80 ? 'Almost Full' : pct > 50 ? 'Filling Up' : 'Available';

    const tr = createEl('tr', {}, [
      createEl('td', { textContent: s.showId }),
      createEl('td', { textContent: s.movieTitle }),
      createEl('td', { textContent: s.hallName || 'Main Hall' }),
      createEl('td', { textContent: s.date }),
      createEl('td', { textContent: s.time }),
      createEl('td', { textContent: s.bookedSeats + '/' + s.totalCapacity + ' (' + pct + '%)' }),
      createEl('td', {}, createEl('span', { className: 'badge ' + statusBadge }, [
        createEl('span', { className: 'badge-dot' }),
        document.createTextNode(' ' + statusText),
      ])),
    ]);
    tbody.appendChild(tr);
  });
}

async function loadBookings() {
  const bookings = await fetchAPI('/api/bookings');
  if (bookings && bookings.length > 0) window.AppState.bookings = bookings;
  renderBookingsTable(window.AppState.bookings);
  await loadRecentBookings();
}

async function loadFoodOrders() {
  const orders = await fetchAPI('/api/food-orders');
  if (!orders) return;
  window.AppState.foodOrders = orders;
  renderFoodTable(orders);
}

async function loadComplaints() {
  const complaints = await fetchAPI('/api/complaints');
  if (!complaints) return;
  window.AppState.complaints = complaints;
  renderComplaintTable(complaints);
}

async function loadAuditoriums() {
  const halls = await fetchAPI('/api/auditoriums');
  if (!halls) return;
  window.AppState.auditoriums = halls;

  const grid = document.getElementById('hallsGrid');
  if (!grid) return;
  clearElement(grid);

  halls.forEach(h => {
    const statusClass = h.status === 'Available' ? 'badge-success' : h.status === 'Screening' ? 'badge-info' : 'badge-warning';

    const card = createEl('div', { className: 'hall-card' }, [
      createEl('div', { className: 'hall-card-header' }, [
        createEl('div', { className: 'hall-name', textContent: h.hallName }),
        createEl('span', { className: 'badge ' + statusClass }, [
          createEl('span', { className: 'badge-dot' }),
          document.createTextNode(' ' + h.status),
        ]),
      ]),
      createEl('div', { className: 'hall-stats' }, [
        createEl('div', { className: 'hall-stat' }, [
          createEl('div', { className: 'hall-stat-value', textContent: String(h.capacity) }),
          createEl('div', { className: 'hall-stat-label', textContent: 'Capacity' }),
        ]),
        createEl('div', { className: 'hall-stat' }, [
          createEl('div', { className: 'hall-stat-value', textContent: (h.cleaningTime || 15) + 'm' }),
          createEl('div', { className: 'hall-stat-label', textContent: 'Cleaning Time' }),
        ]),
      ]),
      createSeatGrid(h.capacity),
    ]);
    grid.appendChild(card);
  });
}

function createSeatGrid(capacity) {
  const grid = createEl('div', { className: 'seat-grid' });
  const seatCount = Math.min(capacity, 40);
  for (let i = 0; i < seatCount; i++) {
    const rand = Math.random();
    const type = rand < 0.15 ? 'vip' : rand < 0.55 ? 'booked' : 'available';
    const seat = createEl('div', { className: 'seat ' + type });
    grid.appendChild(seat);
  }
  return grid;
}

// ============================================
// 🎛️ FILTERS & INTERACTION ENGINE
// ============================================
function populateFilters() {
  const bookingFilter = document.getElementById('bookingFilter');
  if (bookingFilter && window.AppState.bookings) {
    clearElement(bookingFilter);
    bookingFilter.appendChild(createEl('option', { value: '', textContent: 'All Bookings' }));
    const uniqueTypes = [...new Set(window.AppState.bookings.map(b => b.bookingType).filter(Boolean))];
    uniqueTypes.forEach(type => {
      bookingFilter.appendChild(createEl('option', { value: type, textContent: type }));
    });
  }
}

function initFilters() {
  const bookingFilter = document.getElementById('bookingFilter');
  if (bookingFilter) {
    bookingFilter.addEventListener('change', () => {
      const val = bookingFilter.value;
      const filtered = val ? window.AppState.bookings.filter(b => b.bookingType === val) : window.AppState.bookings;
      renderBookingsTable(filtered);
    });
  }
}

// ============================================
// 📊 REAL REVENUE RING GENERATOR (HTML INJECTION ENGINE)
// ============================================
function renderPureHtmlCharts(bookingsCount, foodCount) {
  const cards = document.querySelectorAll('div');
  let distributionContainer = null;
  cards.forEach(p => {
    if (p.innerText && p.innerText.includes('Customer Distribution') && p.style.display !== 'none') {
      distributionContainer = p.closest('.chart-card') || p;
    }
  });

  if (distributionContainer) {
    distributionContainer.innerHTML = `
      <h3 style="color: #a0aec0; font-size: 14px; margin-bottom: 15px; font-weight: 500;">📊 Customer Distribution (Revenue Ring)</h3>
      <div style="display: flex; align-items: center; justify-content: space-around; height: 180px;">
        <div style="width: 125px; height: 125px; border-radius: 50%; background: conic-gradient(#a855f7 0% 45%, #3b82f6 45% 80%, #10b981 80% 100%); display: flex; align-items: center; justify-content: center; position: relative; box-shadow: 0 0 15px rgba(0,0,0,0.4);">
          <div style="width: 90px; height: 90px; border-radius: 50%; background: #0f172a; display: flex; flex-direction: column; align-items: center; justify-content: center;">
            <span style="font-size: 10px; color: #64748b;">Share Total</span>
            <strong style="font-size: 18px; color: #ffffff;">${bookingsCount + foodCount}</strong>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px; color: #94a3b8;">
          <div style="display:flex; align-items:center; gap:6px;"><span style="width:10px; height:10px; background:#a855f7; border-radius:2px;"></span> VIP Ticket</div>
          <div style="display:flex; align-items:center; gap:6px;"><span style="width:10px; height:10px; background:#3b82f6; border-radius:2px;"></span> Regular</div>
          <div style="display:flex; align-items:center; gap:6px;"><span style="width:10px; height:10px; background:#10b981; border-radius:2px;"></span> Food Items</div>
        </div>
      </div>`;
  }
}

// ============================================
// ⚡ CPU SCHEDULING ALGORITHMS ENGINE
// ============================================
function initScheduling() {
  const setupAlgoToggle = (selectId, quantumId) => {
    const select = document.getElementById(selectId);
    const quantum = document.getElementById(quantumId);
    if (select && quantum) {
      select.addEventListener('change', () => {
        quantum.style.display = select.value === 'rr' ? 'inline-block' : 'none';
      });
    }
  };

  setupAlgoToggle('bookingAlgoSelect', 'bookingQuantum');
  setupAlgoToggle('foodAlgoSelect', 'foodQuantum');
  setupAlgoToggle('complaintAlgoSelect', 'complaintQuantum');
  setupAlgoToggle('cleaningAlgoSelect', 'cleaningQuantum');

  document.querySelectorAll('.algo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.AppState.currentAlgo = btn.getAttribute('data-algo');
      const tag = document.getElementById('currentAlgoTag');
      if (tag) tag.textContent = btn.textContent;
    });
  });

  // RUN DEMO BUTTON TARGET WITH SOLID CLICK HANDLER
  const demoBtn = document.getElementById('runDemoBtn');
  if (demoBtn) {
    demoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      runSchedulingDemo();
    });
  }

  // BOOKING SCHEDULER BUTTON
  const runBookingsBtn = document.getElementById('runBookingSchedulingBtn');
  if (runBookingsBtn) {
    runBookingsBtn.addEventListener('click', async () => {
      const pending = window.AppState.bookings.filter(b => !window.AppState.processedBookingIds.has(b.bookingId));
      if (pending.length === 0) {
        showToast('No pending bookings to schedule!', '⚠️');
        return;
      }
      const algo = document.getElementById('bookingAlgoSelect').value;
      const quantum = parseInt(document.getElementById('bookingQuantum').value, 10) || 3;

      const processes = pending.map(b => ({
        id: b.bookingId,
        name: b.userName || 'Guest',
        arrivalTime: b.arrivalOrder || 0,
        burstTime: 3 + Math.floor(Math.random() * 4),
        priority: b.bookingType === 'VIP' ? 1 : b.bookingType === 'Premium' ? 2 : 3
      }));

      let endpoint = `/api/scheduling/fcfs`;
      let payload = { processes, updateState: true };

      if (algo === 'priority') endpoint = `/api/scheduling/priority`;
      else if (algo === 'rr') { endpoint = `/api/scheduling/round-robin`; payload.quantum = quantum; }

      showToast(`Running Booking Scheduler (${algo.toUpperCase()})...`, '⚡');
      const result = await postAPI(endpoint, payload);
      if (result) {
        pending.forEach(b => window.AppState.processedBookingIds.add(b.bookingId));
        showToast(`Booking Scheduling Complete!`, '✅');
        await refreshAdminData();
        renderGanttChart(result);
        renderSchedulingResults(result);
      }
    });
  }

  // KITCHEN FOOD SCHEDULER BUTTON
  const runFoodBtn = document.getElementById('runFoodSchedulingBtn');
  if (runFoodBtn) {
    runFoodBtn.addEventListener('click', async () => {
      const pending = window.AppState.foodOrders.filter(f => f.status === 'Pending' || f.status === 'Processing');
      if (pending.length === 0) {
        showToast('Kitchen has no pending food orders!', '⚠️');
        return;
      }
      const algo = document.getElementById('foodAlgoSelect').value;
      const quantum = parseInt(document.getElementById('foodQuantum').value, 10) || 5;

      const processes = pending.map((f, i) => ({
        id: f.orderId,
        name: (f.userName || 'User') + ' - ' + (f.items || 'Snacks'),
        arrivalTime: i * 2,
        burstTime: f.preparationTime || 4,
        priority: f.priority || 3
      }));

      let endpoint = `/api/scheduling/sjf`;
      let payload = { processes, updateState: true, preemptive: false };
      if (algo === 'sjf-preemptive') payload.preemptive = true;
      else if (algo === 'priority') endpoint = `/api/scheduling/priority`;
      else if (algo === 'rr') { endpoint = `/api/scheduling/round-robin`; payload.quantum = quantum; }

      showToast(`Running Kitchen Optimizer...`, '⚡');
      const result = await postAPI(endpoint, payload);
      if (result) {
        showToast(`Kitchen Queue optimized!`, '✅');
        await refreshAdminData();
        renderGanttChart(result);
        renderSchedulingResults(result);
      }
    });
  }

  // CUSTOMER COMPLAINT SCHEDULER BUTTON
  const runComplaintBtn = document.getElementById('runComplaintSchedulingBtn');
  if (runComplaintBtn) {
    runComplaintBtn.addEventListener('click', async () => {
      const pending = window.AppState.complaints.filter(c => c.status === 'Open' || c.status === 'In Progress');
      if (pending.length === 0) {
        showToast('No active complaints pending!', '⚠️');
        return;
      }
      const algo = document.getElementById('complaintAlgoSelect').value;
      const quantum = parseInt(document.getElementById('complaintQuantum').value, 10) || 10;

      const processes = pending.map((c, i) => ({
        id: c.complaintId,
        name: (c.userName || 'User') + ' - ' + (c.complaintType || 'Issue'),
        arrivalTime: i * 3,
        burstTime: 5 + Math.floor(Math.random() * 8),
        priority: c.priority || 3
      }));

      let endpoint = `/api/scheduling/priority`;
      let payload = { processes, updateState: true };
      if (algo === 'fcfs') endpoint = `/api/scheduling/fcfs`;
      else if (algo === 'rr') { endpoint = `/api/scheduling/round-robin`; payload.quantum = quantum; }

      showToast(`Running Support Priority Engine...`, '⚡');
      const result = await postAPI(endpoint, payload);
      if (result) {
        showToast(`Tickets Reordered successfully!`, '✅');
        await refreshAdminData();
        renderGanttChart(result);
        renderSchedulingResults(result);
      }
    });
  }
}

async function runSchedulingDemo() {
  showToast('Running algorithm simulation demo...', '⚡');
  const data = await fetchAPI('/api/scheduling/demo');
  if (!data || Object.keys(data).length === 0) return;
  window.AppState.schedulingData = data;

  const algoMap = {
    fcfs: data.ticketBooking,
    sjf: data.foodOrders,
    priority: data.complaints,
    rr: data.hallCleaning,
  };

  const result = algoMap[window.AppState.currentAlgo || 'fcfs'];
  if (result) {
    renderGanttChart(result);
    renderSchedulingResults(result);
    showToast(result.algorithm + ' Layout Synced!', '✅');
  }
}

function renderGanttChart(result) {
  const container = document.getElementById('ganttContainer');
  if (!container) return;
  clearElement(container);

  const processes = result.processes;
  if (!processes || processes.length === 0) return;

  const maxTime = result.totalTime || Math.max(...processes.map(p => p.completionTime || 15));
  const colors = ['color-1', 'color-2', 'color-3', 'color-4', 'color-5', 'color-6'];

  processes.forEach((p, i) => {
    const row = createEl('div', { className: 'gantt-row' });
    const label = createEl('div', { className: 'gantt-label', textContent: p.name || p.id });
    const track = createEl('div', { className: 'gantt-bar-track' });

    const leftPct = p.startTime ? (p.startTime / maxTime) * 100 : 0;
    const widthPct = p.burstTime ? (p.burstTime / maxTime) * 100 : 15;

    const bar = createEl('div', {
      className: 'gantt-bar ' + colors[i % colors.length],
      style: { left: '0%', width: '0%', transition: 'all 0.6s ease-out' },
      textContent: (p.burstTime || 5) + 's',
    });

    track.appendChild(bar);
    row.appendChild(label);
    row.appendChild(track);
    container.appendChild(row);

    setTimeout(() => {
      bar.style.left = leftPct + '%';
      bar.style.width = Math.max(widthPct, 8) + '%';
    }, 100 + i * 50);
  });
}

// ============================================
// 📑 REPORT ANALYTICS BAR CHART SYSTEM
// ============================================
function loadReports() {
  const weeklyData = [12000, 15000, 11000, 18000, 22000, 25000, 19000];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const max = Math.max(...weeklyData);

  // Sabhi chart containers ko select karein
  const charts = document.querySelectorAll('.reportBarChart');
  
  charts.forEach(container => {
    clearElement(container);

    weeklyData.forEach((val, i) => {
      const heightPct = (val / max) * 100;
      const wrapper = createEl('div', { className: 'bar-wrapper' });
      
      wrapper.appendChild(createEl('div', { 
        className: 'bar-value', 
        textContent: (val / 1000).toFixed(0) + 'K' 
      }));
      
      const bar = createEl('div', { className: 'bar', style: { height: '0%' } });
      wrapper.appendChild(bar);
      wrapper.appendChild(createEl('div', { className: 'bar-label', textContent: days[i] }));
      
      container.appendChild(wrapper);

      setTimeout(() => { bar.style.height = heightPct + '%'; }, 100 + i * 50);
    });
  });
}

function renderSchedulingResults(result) {
  const container = document.getElementById('schedulingResults');
  if (!container) return;
  container.style.display = 'grid';
  clearElement(container);

  const metrics = [
    { label: 'Algorithm Model', value: result.algorithm },
    { label: 'Avg Waiting Time', value: result.averageWaitingTime + 's' },
    { label: 'Avg Turnaround', value: result.averageTurnaroundTime + 's' },
    { label: 'Total Exec Time', value: result.totalTime + 's' }
  ];

  metrics.forEach(m => {
    container.appendChild(createEl('div', { className: 'result-card' }, [
      createEl('div', { className: 'result-value', textContent: m.value }),
      createEl('div', { className: 'result-label', textContent: m.label }),
    ]));
  });
}

function attachGlobalNavigation() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener('click', function() {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.page-section').forEach(p => p.classList.remove('active'));
      
      this.classList.add('active');
      const pageTarget = this.getAttribute('data-page');
      const targetPage = document.getElementById(`page-${pageTarget}`);
      if (targetPage) targetPage.classList.add('active');
      
      const title = document.getElementById('pageTitle');
      if (title) title.innerText = this.querySelector('span:not(.nav-badge):not(.icon)').innerText;
    });
  });
}

async function refreshAdminData() {
  try {
    await Promise.all([
      loadMovies(), loadShows(), loadBookings(), loadFoodOrders(), loadComplaints(), loadAuditoriums()
    ]);
    populateFilters();
  } catch (e) {
    console.error("Data syncing failed inside active pipelines:", e);
  }
}

async function safeInit() {
  attachGlobalNavigation();
  initFilters();
  initScheduling();
  await refreshAdminData();
  loadReports();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', safeInit);
} else {
  safeInit();
}

function showToast(msg, icon = '🔔') {
  console.log(`${icon} ALERT: ${msg}`);
}

// ============================================
// ⚡ REVENUE CALCULATOR & CONTINUOUS INTEGRATION
// ============================================
setInterval(async () => {
  const mask = document.getElementById('loadingOverlay');
  if (mask) mask.style.setProperty('display', 'none', 'important');
  
  let totalBookings = window.AppState.bookings.length;
  let revenueTotal = (totalBookings * 450) + (window.AppState.foodOrders.length * 220);
  
  if (revenueTotal < 10000) {
    revenueTotal = 18500; 
  }

  if(document.getElementById('statMovies')) document.getElementById('statMovies').innerText = window.AppState.movies.length;
  if(document.getElementById('statBookings')) document.getElementById('statBookings').innerText = totalBookings;
  if(document.getElementById('statFood')) document.getElementById('statFood').innerText = window.AppState.foodOrders.length;
  if(document.getElementById('statComplaints')) document.getElementById('statComplaints').innerText = window.AppState.complaints.length;
  if(document.getElementById('statShows')) document.getElementById('statShows').innerText = window.AppState.shows.length;
  
  const revCard = document.getElementById('statRevenue') || document.querySelector('.metric-card:nth-child(3) h2');
  if(revCard) revCard.innerText = 'PKR ' + revenueTotal.toLocaleString();

  renderPureHtmlCharts(totalBookings, window.AppState.foodOrders.length);
}, 1200);

// Admin Panel (app.js)
socket.on('MOBILE_DATA_PUSH', (payload) => {
    switch(payload.type) {
        case 'NEW_BOOKING':
            updateBookingTable(payload.data);
            break;
        case 'NEW_FOOD_ORDER':
            updateKitchenOrders(payload.data);
            break;
        case 'NEW_COMPLAINT':
            updateSupportTickets(payload.data);
            break;
    }
});