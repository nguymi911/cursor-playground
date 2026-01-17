const request = require('supertest');
const app = require('./server');

describe('DateTime API', () => {
    describe('GET /api/datetime', () => {
        it('should return 200 status code', async () => {
            const response = await request(app).get('/api/datetime');
            expect(response.status).toBe(200);
        });

        it('should return JSON response', async () => {
            const response = await request(app).get('/api/datetime');
            expect(response.headers['content-type']).toMatch(/json/);
        });

        it('should return required fields: date, time, timezone, timestamp', async () => {
            const response = await request(app).get('/api/datetime');
            expect(response.body).toHaveProperty('date');
            expect(response.body).toHaveProperty('time');
            expect(response.body).toHaveProperty('timezone');
            expect(response.body).toHaveProperty('timestamp');
        });

        it('should return date in expected format', async () => {
            const response = await request(app).get('/api/datetime');
            const { date } = response.body;
            
            // Date should be a string
            expect(typeof date).toBe('string');
            
            // Date should contain a weekday, month, day, and year
            expect(date.length).toBeGreaterThan(0);
            
            // Example: "Monday, January 15, 2024"
            // Should contain at least a comma (format indicator)
            expect(date).toMatch(/,/);
        });

        it('should return time in expected format', async () => {
            const response = await request(app).get('/api/datetime');
            const { time } = response.body;
            
            // Time should be a string
            expect(typeof time).toBe('string');
            
            // Time should match format: HH:MM:SS AM/PM
            // Example: "02:30:45 PM"
            expect(time).toMatch(/^\d{1,2}:\d{2}:\d{2}\s(AM|PM)$/);
        });

        it('should return valid timezone', async () => {
            const response = await request(app).get('/api/datetime');
            const { timezone } = response.body;
            
            // Timezone should be a string
            expect(typeof timezone).toBe('string');
            
            // Timezone should not be empty
            expect(timezone.length).toBeGreaterThan(0);
            
            // Should be either IANA format (e.g., "America/New_York") or UTC offset (e.g., "UTC+05:30")
            const isIANA = /^[A-Za-z_]+\/[A-Za-z_]+/.test(timezone);
            const isUTCOffset = /^UTC[+-]\d{2}:\d{2}$/.test(timezone);
            expect(isIANA || isUTCOffset).toBe(true);
        });

        it('should return valid ISO timestamp', async () => {
            const response = await request(app).get('/api/datetime');
            const { timestamp } = response.body;
            
            // Timestamp should be a string
            expect(typeof timestamp).toBe('string');
            
            // Should be valid ISO 8601 format
            expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
            
            // Should be a valid Date
            const date = new Date(timestamp);
            expect(date.toISOString()).toBe(timestamp);
        });

        it('should return current date/time (within reasonable time range)', async () => {
            const beforeRequest = new Date();
            const response = await request(app).get('/api/datetime');
            const afterRequest = new Date();
            
            const responseDate = new Date(response.body.timestamp);
            
            // Response time should be between before and after request time
            expect(responseDate.getTime()).toBeGreaterThanOrEqual(beforeRequest.getTime() - 1000);
            expect(responseDate.getTime()).toBeLessThanOrEqual(afterRequest.getTime() + 1000);
        });

        it('should return different timestamps for subsequent requests', async () => {
            const response1 = await request(app).get('/api/datetime');
            
            // Wait a bit to ensure different timestamp
            await new Promise(resolve => setTimeout(resolve, 1100));
            
            const response2 = await request(app).get('/api/datetime');
            
            // Timestamps should be different (at least 1 second apart)
            expect(response1.body.timestamp).not.toBe(response2.body.timestamp);
        });
    });

    describe('Static file serving', () => {
        it('should serve index.html', async () => {
            const response = await request(app).get('/');
            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toMatch(/html/);
        });

        it('should serve styles.css', async () => {
            const response = await request(app).get('/styles.css');
            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toMatch(/css/);
        });

        it('should serve script.js', async () => {
            const response = await request(app).get('/script.js');
            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toMatch(/javascript/);
        });
    });
});