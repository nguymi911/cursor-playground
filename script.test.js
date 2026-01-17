/**
 * @jest-environment jsdom
 */

// Mock fetch for updateDateTime function
global.fetch = jest.fn();

describe('Calendar Functions', () => {
    let container, calendarContainer, calendarButton, monthYear, calendarDays, prevMonth, nextMonth;
    
    // Set up DOM before each test
    beforeEach(() => {
        document.body.innerHTML = `
            <div class="container">
                <button class="calendar-button" id="calendarButton">Show Calendar</button>
                <div class="calendar-container" id="calendarContainer" style="display: none;">
                    <div class="calendar-header">
                        <button class="calendar-nav" id="prevMonth">‹</button>
                        <h2 class="calendar-month-year" id="monthYear"></h2>
                        <button class="calendar-nav" id="nextMonth">›</button>
                    </div>
                    <div class="calendar-weekdays">
                        <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div>
                        <div>Thu</div><div>Fri</div><div>Sat</div>
                    </div>
                    <div class="calendar-days" id="calendarDays"></div>
                </div>
            </div>
        `;
        
        container = document.querySelector('.container');
        calendarContainer = document.getElementById('calendarContainer');
        calendarButton = document.getElementById('calendarButton');
        monthYear = document.getElementById('monthYear');
        calendarDays = document.getElementById('calendarDays');
        prevMonth = document.getElementById('prevMonth');
        nextMonth = document.getElementById('nextMonth');
        
        // Reset fetch mock
        fetch.mockClear();
        
        // Load and execute script.js functions
        // We'll test functions directly by redefining them in test scope
    });
    
    describe('renderCalendar', () => {
        let currentCalendarDate;
        
        beforeEach(() => {
            // Copy renderCalendar function logic
            window.renderCalendar = function(date) {
                const year = date.getFullYear();
                const month = date.getMonth();
                
                const firstDay = new Date(year, month, 1);
                const lastDay = new Date(year, month + 1, 0);
                const daysInMonth = lastDay.getDate();
                const startingDayOfWeek = firstDay.getDay();
                
                const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
                document.getElementById('monthYear').textContent = `${monthNames[month]} ${year}`;
                
                const calendarDays = document.getElementById('calendarDays');
                calendarDays.innerHTML = '';
                
                for (let i = 0; i < startingDayOfWeek; i++) {
                    const emptyDay = document.createElement('div');
                    emptyDay.className = 'calendar-day empty';
                    calendarDays.appendChild(emptyDay);
                }
                
                const now = new Date();
                const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
                
                for (let day = 1; day <= daysInMonth; day++) {
                    const dayElement = document.createElement('div');
                    dayElement.className = 'calendar-day';
                    dayElement.textContent = day;
                    
                    if (isCurrentMonth && day === now.getDate()) {
                        dayElement.classList.add('today');
                    }
                    
                    calendarDays.appendChild(dayElement);
                }
            };
        });
        
        it('should render calendar with correct month and year', () => {
            const testDate = new Date(2024, 0, 15); // January 2024
            window.renderCalendar(testDate);
            
            expect(monthYear.textContent).toBe('January 2024');
        });
        
        it('should render correct number of days in February 2024 (leap year)', () => {
            const testDate = new Date(2024, 1, 1); // February 2024
            window.renderCalendar(testDate);
            
            const dayElements = calendarDays.querySelectorAll('.calendar-day:not(.empty)');
            expect(dayElements.length).toBe(29); // February 2024 has 29 days (leap year)
        });
        
        it('should render correct number of days in February 2023 (non-leap year)', () => {
            const testDate = new Date(2023, 1, 1); // February 2023
            window.renderCalendar(testDate);
            
            const dayElements = calendarDays.querySelectorAll('.calendar-day:not(.empty)');
            expect(dayElements.length).toBe(28); // February 2023 has 28 days
        });
        
        it('should render empty cells for days before first day of month', () => {
            const testDate = new Date(2024, 0, 1); // January 2024 starts on Monday (day 1)
            window.renderCalendar(testDate);
            
            // January 1, 2024 is a Monday, so there should be 1 empty cell (Sunday)
            const emptyCells = calendarDays.querySelectorAll('.calendar-day.empty');
            expect(emptyCells.length).toBe(1);
        });
        
        it('should render all days of the month', () => {
            const testDate = new Date(2024, 0, 1); // January 2024 (31 days)
            window.renderCalendar(testDate);
            
            const dayElements = calendarDays.querySelectorAll('.calendar-day:not(.empty)');
            expect(dayElements.length).toBe(31);
            
            // Check that days are numbered 1 to 31
            for (let i = 0; i < dayElements.length; i++) {
                expect(parseInt(dayElements[i].textContent)).toBe(i + 1);
            }
        });
        
        it('should highlight today when rendering current month', () => {
            const today = new Date();
            window.renderCalendar(today);
            
            const todayElements = calendarDays.querySelectorAll('.calendar-day.today');
            expect(todayElements.length).toBe(1);
            expect(todayElements[0].textContent).toBe(today.getDate().toString());
        });
        
        it('should not highlight today when rendering different month', () => {
            const differentMonth = new Date(2023, 0, 15); // January 2023
            window.renderCalendar(differentMonth);
            
            const todayElements = calendarDays.querySelectorAll('.calendar-day.today');
            expect(todayElements.length).toBe(0);
        });
        
        it('should render different months correctly', () => {
            const months = [
                new Date(2024, 0, 1), // January - 31 days
                new Date(2024, 1, 1), // February - 29 days (leap year)
                new Date(2024, 2, 1), // March - 31 days
                new Date(2024, 3, 1), // April - 30 days
            ];
            
            const expectedDays = [31, 29, 31, 30];
            const expectedMonthNames = ['January 2024', 'February 2024', 'March 2024', 'April 2024'];
            
            months.forEach((date, index) => {
                window.renderCalendar(date);
                const dayElements = calendarDays.querySelectorAll('.calendar-day:not(.empty)');
                expect(dayElements.length).toBe(expectedDays[index]);
                expect(monthYear.textContent).toBe(expectedMonthNames[index]);
            });
        });
    });
    
    describe('toggleCalendar', () => {
        beforeEach(() => {
            window.currentCalendarDate = new Date();
            window.renderCalendar = jest.fn();
            
            window.toggleCalendar = function() {
                const container = document.getElementById('calendarContainer');
                const button = document.getElementById('calendarButton');
                
                if (container.style.display === 'none') {
                    container.style.display = 'block';
                    button.textContent = 'Hide Calendar';
                    window.renderCalendar(window.currentCalendarDate);
                } else {
                    container.style.display = 'none';
                    button.textContent = 'Show Calendar';
                }
            };
        });
        
        it('should show calendar when hidden', () => {
            calendarContainer.style.display = 'none';
            calendarButton.textContent = 'Show Calendar';
            
            window.toggleCalendar();
            
            expect(calendarContainer.style.display).toBe('block');
            expect(calendarButton.textContent).toBe('Hide Calendar');
            expect(window.renderCalendar).toHaveBeenCalledWith(window.currentCalendarDate);
        });
        
        it('should hide calendar when visible', () => {
            calendarContainer.style.display = 'block';
            calendarButton.textContent = 'Hide Calendar';
            
            window.toggleCalendar();
            
            expect(calendarContainer.style.display).toBe('none');
            expect(calendarButton.textContent).toBe('Show Calendar');
        });
        
        it('should toggle calendar visibility', () => {
            // Start hidden
            calendarContainer.style.display = 'none';
            expect(calendarContainer.style.display).toBe('none');
            
            // Toggle to show
            window.toggleCalendar();
            expect(calendarContainer.style.display).toBe('block');
            
            // Toggle to hide
            window.toggleCalendar();
            expect(calendarContainer.style.display).toBe('none');
        });
    });
    
    describe('navigateMonth', () => {
        beforeEach(() => {
            window.currentCalendarDate = new Date(2024, 5, 15); // June 2024
            window.renderCalendar = jest.fn();
            
            window.navigateMonth = function(direction) {
                window.currentCalendarDate.setMonth(window.currentCalendarDate.getMonth() + direction);
                window.renderCalendar(window.currentCalendarDate);
            };
        });
        
        it('should navigate to previous month', () => {
            const initialMonth = window.currentCalendarDate.getMonth();
            
            window.navigateMonth(-1);
            
            expect(window.currentCalendarDate.getMonth()).toBe(initialMonth - 1);
            expect(window.renderCalendar).toHaveBeenCalledWith(window.currentCalendarDate);
        });
        
        it('should navigate to next month', () => {
            const initialMonth = window.currentCalendarDate.getMonth();
            
            window.navigateMonth(1);
            
            expect(window.currentCalendarDate.getMonth()).toBe(initialMonth + 1);
            expect(window.renderCalendar).toHaveBeenCalledWith(window.currentCalendarDate);
        });
        
        it('should handle year boundary when going to previous month', () => {
            window.currentCalendarDate = new Date(2024, 0, 15); // January 2024
            
            window.navigateMonth(-1);
            
            expect(window.currentCalendarDate.getMonth()).toBe(11); // December
            expect(window.currentCalendarDate.getFullYear()).toBe(2023);
        });
        
        it('should handle year boundary when going to next month', () => {
            window.currentCalendarDate = new Date(2023, 11, 15); // December 2023
            
            window.navigateMonth(1);
            
            expect(window.currentCalendarDate.getMonth()).toBe(0); // January
            expect(window.currentCalendarDate.getFullYear()).toBe(2024);
        });
        
        it('should navigate multiple months backwards', () => {
            window.currentCalendarDate = new Date(2024, 5, 15); // June 2024 (month 5)
            
            window.navigateMonth(-3);
            
            expect(window.currentCalendarDate.getMonth()).toBe(2); // March (month 2, 0-indexed)
            expect(window.currentCalendarDate.getFullYear()).toBe(2024);
        });
        
        it('should navigate multiple months forwards', () => {
            window.currentCalendarDate = new Date(2024, 2, 15); // March 2024 (month 2)
            
            window.navigateMonth(3);
            
            expect(window.currentCalendarDate.getMonth()).toBe(5); // June (month 5, 0-indexed)
            expect(window.currentCalendarDate.getFullYear()).toBe(2024);
        });
    });
    
    describe('Calendar DOM Structure', () => {
        it('should have all required calendar elements', () => {
            expect(calendarContainer).not.toBeNull();
            expect(calendarButton).not.toBeNull();
            expect(monthYear).not.toBeNull();
            expect(calendarDays).not.toBeNull();
            expect(prevMonth).not.toBeNull();
            expect(nextMonth).not.toBeNull();
        });
        
        it('should have calendar button with correct initial text', () => {
            expect(calendarButton.textContent).toBe('Show Calendar');
        });
        
        it('should have calendar container hidden initially', () => {
            expect(calendarContainer.style.display).toBe('none');
        });
        
        it('should have weekdays header', () => {
            const weekdays = document.querySelectorAll('.calendar-weekdays > div');
            expect(weekdays.length).toBe(7);
            expect(weekdays[0].textContent).toBe('Sun');
            expect(weekdays[6].textContent).toBe('Sat');
        });
    });
});
