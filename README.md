# Playwright E2E Testing Dashboard

A comprehensive web-based dashboard for running and visualizing Playwright E2E tests with real-time monitoring and detailed reporting.

## Features

- 🚀 **Web-based Dashboard**: Modern, responsive interface for test management
- 🔄 **Real-time Monitoring**: Live test output and status updates via WebSocket
- 📊 **Visual Reports**: Integrated Playwright HTML reports
- 🌐 **Multi-browser Support**: Test across Chromium, Firefox, WebKit, and mobile devices
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🎯 **Selective Testing**: Run specific test files or browser configurations
- 📈 **Test History**: Track test results over time with detailed summaries

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install Playwright browsers:**
   ```bash
   npm run install-browsers
   ```

## Usage

### Starting the Dashboard

1. **Start the server:**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

2. **Open your browser:**
   Navigate to `http://localhost:3000`

### Running Tests

#### Via Dashboard
1. Open the dashboard in your browser
2. Optionally specify a test file (e.g., `example.spec.js`)
3. Select a browser or leave empty for all browsers
4. Click "Run Tests"
5. Monitor real-time output and view results

#### Via Command Line
```bash
# Run all tests
npm test

# Run specific test file
npm test tests/example.spec.js

# Run with headed browser
npm run test:headed

# Open Playwright UI mode
npm run test:ui

# View last test report
npm run test:report
```

### Dashboard Features

#### Test Controls
- **Test File**: Specify a particular test file to run (optional)
- **Browser**: Choose specific browser or run on all browsers
- **Run Tests**: Execute tests with real-time monitoring
- **Clear Results**: Remove all previous test results

#### Real-time Monitoring
- Live test output display
- Connection status indicator
- Test execution progress

#### Results Visualization
- Test success/failure status
- Execution timestamps
- Detailed test summaries
- Expandable output logs
- Direct links to HTML reports

## Project Structure

```
├── server.js              # Express.js server with Socket.io
├── playwright.config.js   # Playwright configuration
├── package.json           # Dependencies and scripts
├── public/
│   ├── index.html         # Dashboard interface
│   └── app.js            # Frontend JavaScript
├── tests/
│   ├── example.spec.js    # Sample dashboard tests
│   └── advanced.spec.js   # Advanced feature tests
├── test-results/          # JSON test results (auto-generated)
└── playwright-report/     # HTML reports (auto-generated)
```

## API Endpoints

- `GET /` - Dashboard interface
- `GET /api/results` - Get all test results and status
- `POST /api/run-tests` - Execute tests
- `DELETE /api/results` - Clear test results
- `GET /api/report/:id` - View HTML report for specific test run

## WebSocket Events

- `testStarted` - Test execution began
- `testOutput` - Real-time test output
- `testCompleted` - Test execution finished
- `testError` - Test execution error
- `initialData` - Initial dashboard data

## Configuration

### Playwright Configuration
Edit `playwright.config.js` to customize:
- Test directory
- Browser configurations
- Reporting options
- Base URL
- Retry policies

### Server Configuration
Environment variables:
- `PORT` - Server port (default: 3000)

## Sample Tests

The project includes sample tests that demonstrate:
- Dashboard functionality testing
- API endpoint testing
- UI interaction testing
- Responsive design testing
- Error handling
- Performance testing

## Browser Support

- **Chromium** (Desktop)
- **Firefox** (Desktop)
- **WebKit** (Desktop Safari)
- **Mobile Chrome** (Pixel 5)
- **Mobile Safari** (iPhone 12)

## Development

### Adding New Tests
1. Create test files in the `tests/` directory
2. Follow Playwright test syntax
3. Tests will automatically appear in dashboard results

### Customizing the Dashboard
- Modify `public/index.html` for UI changes
- Edit `public/app.js` for functionality changes
- Update `server.js` for backend modifications

### Extending Functionality
- Add new API endpoints in `server.js`
- Implement additional WebSocket events
- Customize test reporting formats

## Troubleshooting

### Common Issues

1. **Tests not running:**
   - Ensure Playwright browsers are installed: `npm run install-browsers`
   - Check that port 3000 is available
   - Verify test files exist in `tests/` directory

2. **Dashboard not loading:**
   - Confirm server is running on correct port
   - Check browser console for JavaScript errors
   - Verify WebSocket connection

3. **Reports not displaying:**
   - Ensure tests have completed successfully
   - Check `playwright-report/` directory exists
   - Verify HTML reporter is configured

### Debug Mode
Run tests with additional debugging:
```bash
DEBUG=pw:api npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Submit a pull request

## License

MIT License - see LICENSE file for details
