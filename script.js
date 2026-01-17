async function updateDateTime() {
    try {
        const response = await fetch('/api/datetime');
        const data = await response.json();
        
        // Update DOM with data from Node.js server (OS time)
        document.getElementById('dateDisplay').textContent = data.date;
        document.getElementById('timeDisplay').textContent = data.time;
        document.getElementById('timezoneDisplay').textContent = data.timezone;
    } catch (error) {
        console.error('Error fetching datetime:', error);
        document.getElementById('timeDisplay').textContent = 'Error loading time';
    }
}

// Update immediately
updateDateTime();

// Update every second
setInterval(updateDateTime, 1000);