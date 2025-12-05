// js/app.js

// DOM Elements
const monthSelect = document.getElementById('monthSelect');
const yearSelect = document.getElementById('yearSelect');
const resetMonthBtn = document.getElementById('resetMonthBtn');
const todayHabitsEl = document.getElementById('todayHabits');
const monthTableEl = document.getElementById('monthTable');
const habitsListEl = document.getElementById('habitsList');
const newHabitName = document.getElementById('newHabitName');
const newHabitGoal = document.getElementById('newHabitGoal');
const addHabitBtn = document.getElementById('addHabitBtn');

// State
let state = {
    habits: [],
    habitLogs: {},
    selectedDate: new Date(),
    selectedYear: new Date().getFullYear(),
    selectedMonth: new Date().getMonth()
};

// Initialize the app
function init() {
    loadData();
    setupEventListeners();
    renderMonthYearSelectors();
    renderAll();
    initCharts();
}

// Load data from localStorage
function loadData() {
    const savedData = localStorage.getItem('habitTrackerData');
    if (savedData) {
        const { habits, habitLogs } = JSON.parse(savedData);
        state.habits = habits;
        state.habitLogs = habitLogs || {};
    } else {
        // Set default habits
        state.habits = [
            { id: generateId(), name: 'Wake up early', goal: 25, active: true },
            { id: generateId(), name: 'Exercise', goal: 20, active: true },
            { id: generateId(), name: 'Read 10 pages', goal: 25, active: true },
            { id: generateId(), name: 'Drink 8 glasses of water', goal: 30, active: true },
            { id: generateId(), name: 'Meditate', goal: 20, active: true },
            { id: generateId(), name: 'No junk food', goal: 25, active: true },
            { id: generateId(), name: 'Learn something new', goal: 20, active: true },
            { id: generateId(), name: 'Go to bed before 11 PM', goal: 25, active: true }
        ];
        state.habitLogs = {};
        saveData();
    }
}

// Save data to localStorage
function saveData() {
    const dataToSave = {
        habits: state.habits,
        habitLogs: state.habitLogs
    };
    localStorage.setItem('habitTrackerData', JSON.stringify(dataToSave));
}

// Generate a simple ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Get today's date as YYYY-MM-DD
function getTodayStr() {
    const today = new Date();
    return formatDate(today);
}

// Format date as YYYY-MM-DD
function formatDate(date) {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
}

// Set up event listeners
function setupEventListeners() {
    // Month/Year selectors
    monthSelect.addEventListener('change', (e) => {
        state.selectedMonth = parseInt(e.target.value);
        renderAll();
    });

    yearSelect.addEventListener('change', (e) => {
        state.selectedYear = parseInt(e.target.value);
        renderAll();
    });

    // Reset month button
    resetMonthBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to reset all data for this month? This cannot be undone.')) {
            resetMonth(state.selectedYear, state.selectedMonth);
        }
    });

    // Add habit button
    addHabitBtn.addEventListener('click', addHabit);
    newHabitName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && newHabitName.value.trim()) {
            addHabit();
        }
    });

    // Enable/disable add button based on input
    newHabitName.addEventListener('input', () => {
        addHabitBtn.disabled = !newHabitName.value.trim();
    });
}

// Add a new habit
function addHabit() {
    const name = newHabitName.value.trim();
    if (!name) return;

    const goal = parseInt(newHabitGoal.value) || 20;
    const newHabit = {
        id: generateId(),
        name,
        goal,
        active: true
    };

    state.habits.push(newHabit);
    saveData();
    renderAll();

    // Reset form
    newHabitName.value = '';
    newHabitGoal.value = '20';
    newHabitName.focus();
}

// Toggle habit completion for a specific date
function toggleHabitCompletion(habitId, dateStr) {
    if (!state.habitLogs[dateStr]) {
        state.habitLogs[dateStr] = {};
    }
    
    const isCompleted = state.habitLogs[dateStr][habitId];
    state.habitLogs[dateStr][habitId] = !isCompleted;
    
    saveData();
    renderAll();
}

// Toggle habit active status
function toggleHabitActive(habitId) {
    const habit = state.habits.find(h => h.id === habitId);
    if (habit) {
        habit.active = !habit.active;
        saveData();
        renderAll();
    }
}

// Delete a habit
function deleteHabit(habitId) {
    if (confirm('Are you sure you want to delete this habit? This cannot be undone.')) {
        state.habits = state.habits.filter(h => h.id !== habitId);
        
        // Remove habit from all logs
        for (const date in state.habitLogs) {
            if (state.habitLogs[date][habitId]) {
                delete state.habitLogs[date][habitId];
            }
        }
        
        saveData();
        renderAll();
    }
}

// Reset all data for a specific month
function resetMonth(year, month) {
    const monthStr = (month + 1).toString().padStart(2, '0');
    const monthPrefix = `${year}-${monthStr}-`;
    
    // Filter out entries for the selected month
    const newHabitLogs = {};
    for (const date in state.habitLogs) {
        if (!date.startsWith(monthPrefix)) {
            newHabitLogs[date] = state.habitLogs[date];
        }
    }
    
    state.habitLogs = newHabitLogs;
    saveData();
    renderAll();
}

// Render month and year selectors
function renderMonthYearSelectors() {
    // Populate month dropdown
    monthSelect.innerHTML = '';
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    months.forEach((month, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = month;
        if (index === state.selectedMonth) {
            option.selected = true;
        }
        monthSelect.appendChild(option);
    });

    // Populate year dropdown (current year - 5 to current year + 5)
    yearSelect.innerHTML = '';
    const currentYear = new Date().getFullYear();
    for (let year = currentYear - 5; year <= currentYear + 5; year++) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        if (year === state.selectedYear) {
            option.selected = true;
        }
        yearSelect.appendChild(option);
    }
}

// Render today's habits
function renderTodayView() {
    const todayStr = getTodayStr();
    const today = new Date(todayStr);
    const todayFormatted = today.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    todayHabitsEl.innerHTML = `<h3>${todayFormatted}</h3>`;
    
    const activeHabits = state.habits.filter(habit => habit.active);
    
    if (activeHabits.length === 0) {
        todayHabitsEl.innerHTML += '<p>No active habits. Add some habits in the settings!</p>';
        return;
    }

    activeHabits.forEach(habit => {
        const isCompleted = state.habitLogs[todayStr] && state.habitLogs[todayStr][habit.id];
        
        const habitEl = document.createElement('div');
        habitEl.className = 'habit-item';
        habitEl.innerHTML = `
            <input type="checkbox" id="today-${habit.id}" 
                   ${isCompleted ? 'checked' : ''}>
            <label for="today-${habit.id}">${habit.name}</label>
        `;
        
        habitEl.querySelector('input').addEventListener('change', () => {
            toggleHabitCompletion(habit.id, todayStr);
        });
        
        todayHabitsEl.appendChild(habitEl);
    });
}

// Render monthly table
function renderMonthTable() {
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');
    
    // Create header row with days
    const headerRow = document.createElement('tr');
    headerRow.innerHTML = '<th>Habit</th>';
    
    const daysInMonth = new Date(state.selectedYear, state.selectedMonth + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        const th = document.createElement('th');
        th.textContent = day;
        headerRow.appendChild(th);
    }
    thead.appendChild(headerRow);
    
    // Create rows for each active habit
    const activeHabits = state.habits.filter(habit => habit.active);
    
    if (activeHabits.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = daysInMonth + 1;
        cell.textContent = 'No active habits. Add some in the settings!';
        cell.style.textAlign = 'center';
        cell.style.padding = '20px';
        row.appendChild(cell);
        tbody.appendChild(row);
    } else {
        activeHabits.forEach(habit => {
            const row = document.createElement('tr');
            const nameCell = document.createElement('td');
            nameCell.textContent = habit.name;
            row.appendChild(nameCell);
            
            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(state.selectedYear, state.selectedMonth, day);
                const dateStr = formatDate(date);
                const isCompleted = state.habitLogs[dateStr] && state.habitLogs[dateStr][habit.id];
                
                const cell = document.createElement('td');
                if (isCompleted) {
                    cell.classList.add('completed');
                }
                
                cell.addEventListener('click', () => {
                    toggleHabitCompletion(habit.id, dateStr);
                });
                
                // Add tooltip with date
                cell.title = date.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                });
                
                row.appendChild(cell);
            }
            
            tbody.appendChild(row);
        });
    }
    
    table.appendChild(thead);
    table.appendChild(tbody);
    monthTableEl.innerHTML = '';
    monthTableEl.appendChild(table);
}

// Render habits list in settings
function renderHabitSettings() {
    habitsListEl.innerHTML = '';
    
    if (state.habits.length === 0) {
        habitsListEl.innerHTML = '<p>No habits yet. Add your first habit above!</p>';
        return;
    }
    
    state.habits.forEach(habit => {
        const habitEl = document.createElement('div');
        habitEl.className = 'habit-settings';
        
        const habitInfo = document.createElement('div');
        habitInfo.innerHTML = `
            <div><strong>${habit.name}</strong></div>
            <div>Goal: ${habit.goal} days/month</div>
        `;
        
        const actions = document.createElement('div');
        actions.className = 'habit-actions';
        
        const toggleBtn = document.createElement('button');
        toggleBtn.textContent = habit.active ? 'Deactivate' : 'Activate';
        toggleBtn.className = habit.active ? '' : 'secondary';
        toggleBtn.addEventListener('click', () => toggleHabitActive(habit.id));
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.className = 'delete-btn';
        deleteBtn.addEventListener('click', () => deleteHabit(habit.id));
        
        actions.appendChild(toggleBtn);
        actions.appendChild(deleteBtn);
        
        habitEl.appendChild(habitInfo);
        habitEl.appendChild(actions);
        habitsListEl.appendChild(habitEl);
    });
}

// Render everything
function renderAll() {
    renderTodayView();
    renderMonthTable();
    renderHabitSettings();
    updateCharts(state.habits, state.habitLogs, state.selectedYear, state.selectedMonth);
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
