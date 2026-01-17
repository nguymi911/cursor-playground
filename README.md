# DateTime Web Application

A simple web application that displays the current date and time from the operating system, served via a Node.js backend.

## Features

- Real-time date and time display
- Updates every second
- Shows full date, time, and timezone information
- Beautiful, modern UI with responsive design
- Server-side datetime retrieval from OS

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

1. Start the server:
```bash
npm start
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

The server will start on port 3000 by default. You can change the port by setting the `PORT` environment variable.

## Project Structure

```
├── server.js          # Express server with datetime API endpoint
├── index.html         # Main HTML page
├── styles.css         # CSS styling
├── script.js          # Client-side JavaScript for fetching and displaying datetime
├── package.json       # Node.js dependencies and scripts
└── README.md          # This file
```

## API Endpoints

- `GET /api/datetime` - Returns current date/time from the server's OS as JSON

Response format:
```json
{
  "date": "Monday, January 15, 2024",
  "time": "02:30:45 PM",
  "timezone": "America/New_York",
  "timestamp": "2024-01-15T19:30:45.123Z"
}
```

## Technologies Used

- **Node.js** - Runtime environment
- **Express** - Web framework
- **HTML/CSS/JavaScript** - Frontend

## License

ISC