// js/charts.js
let dailyProgressChart;
let topHabitsChart;

// Initialize charts
function initCharts() {
    const dailyCtx = document.getElementById('dailyProgressChart').getContext('2d');
    const topHabitsCtx = document.getElementById('topHabitsChart').getContext('2d');
    
    // Daily Progress Chart
    dailyProgressChart = new Chart(dailyCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Daily Completion %',
                data: [],
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.3,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Daily Completion Percentage'
                }
            },
            scales: {
                y: {
                    min: 0,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Completion %'
                    }
                }
            }
        }
    });
    
    // Top Habits Chart
    topHabitsChart = new Chart(topHabitsCtx, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Days Completed',
                data: [],
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Top Habits This Month'
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Days Completed'
                    }
                }
            }
        }
    });
}

// Update charts with new data
function updateCharts(habits, habitLogs, year, month) {
    updateDailyProgressChart(habits, habitLogs, year, month);
    updateTopHabitsChart(habits, habitLogs, year, month);
}

// Update daily progress chart
function updateDailyProgressChart(habits, habitLogs, year, month) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const activeHabits = habits.filter(habit => habit.active);
    const totalActiveHabits = activeHabits.length;
    
    const labels = [];
    const data = [];
    
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateStr = formatDate(date);
        
        labels.push(day.toString());
        
        if (totalActiveHabits === 0) {
            data.push(0);
            continue;
        }
        
        let completedCount = 0;
        
        activeHabits.forEach(habit => {
            if (habitLogs[dateStr] && habitLogs[dateStr][habit.id]) {
                completedCount++;
            }
        });
        
        const completionPercentage = Math.round((completedCount / totalActiveHabits) * 100);
        data.push(completionPercentage);
    }
    
    dailyProgressChart.data.labels = labels;
    dailyProgressChart.data.datasets[0].data = data;
    dailyProgressChart.update();
}

// Update top habits chart
function updateTopHabitsChart(habits, habitLogs, year, month) {
    const activeHabits = habits.filter(habit => habit.active);
    const monthStr = (month + 1).toString().padStart(2, '0');
    const monthPrefix = `${year}-${monthStr}-`;
    
    // Calculate days completed for each habit
    const habitStats = activeHabits.map(habit => {
        let completedDays = 0;
        
        for (const date in habitLogs) {
            if (date.startsWith(monthPrefix) && habitLogs[date][habit.id]) {
                completedDays++;
            }
        }
        
        return {
            name: habit.name,
            completedDays
        };
    });
    
    // Sort by completed days (descending) and take top 10
    const sortedHabits = [...habitStats]
        .sort((a, b) => b.completedDays - a.completedDays)
        .slice(0, 10);
    
    const labels = sortedHabits.map(habit => habit.name);
    const data = sortedHabits.map(habit => habit.completedDays);
    
    topHabitsChart.data.labels = labels;
    topHabitsChart.data.datasets[0].data = data;
    topHabitsChart.update();
}

// Helper function to format date as YYYY-MM-DD
function formatDate(date) {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
}
