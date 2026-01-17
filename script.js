let currentCalendarDate = new Date();

async function updateDateTime() {
    try {
        const response = await fetch('/api/datetime');
        const data = await response.json();
        
        // Update DOM with data from Node.js server (OS time)
        document.getElementById('dateDisplay').textContent = data.date;
        document.getElementById('timeDisplay').textContent = data.time;
        document.getElementById('timezoneDisplay').textContent = data.timezone;
        
        // Update current calendar date from server
        currentCalendarDate = new Date(data.timestamp);
    } catch (error) {
        console.error('Error fetching datetime:', error);
        document.getElementById('timeDisplay').textContent = 'Error loading time';
    }
}

function renderCalendar(date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    // Update month/year header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('monthYear').textContent = `${monthNames[month]} ${year}`;
    
    // Clear previous calendar days
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        calendarDays.appendChild(emptyDay);
    }
    
    // Get current date for highlighting
    const now = new Date();
    const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        // Highlight current day
        if (isCurrentMonth && day === now.getDate()) {
            dayElement.classList.add('today');
        }
        
        calendarDays.appendChild(dayElement);
    }
}

function toggleCalendar() {
    const container = document.getElementById('calendarContainer');
    const button = document.getElementById('calendarButton');
    
    if (container.style.display === 'none') {
        container.style.display = 'block';
        button.textContent = 'Hide Calendar';
        renderCalendar(currentCalendarDate);
    } else {
        container.style.display = 'none';
        button.textContent = 'Show Calendar';
    }
}

function navigateMonth(direction) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
    renderCalendar(currentCalendarDate);
}

// Event listeners
document.getElementById('calendarButton').addEventListener('click', toggleCalendar);
document.getElementById('prevMonth').addEventListener('click', () => navigateMonth(-1));
document.getElementById('nextMonth').addEventListener('click', () => navigateMonth(1));

// Update immediately
updateDateTime();

// Update every second
setInterval(updateDateTime, 1000);