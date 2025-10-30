const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const { exec } = require('child_process');
const moment = require('moment');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Store test results and execution status
let testResults = [];
let isTestRunning = false;
let currentTestProcess = null;

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get all test results
app.get('/api/results', (req, res) => {
  res.json({
    results: testResults,
    isRunning: isTestRunning
  });
});

// Get available test files
app.get('/api/test-files', async (req, res) => {
  try {
    const testsDir = path.join(__dirname, 'tests');
    
    if (!await fs.pathExists(testsDir)) {
      return res.json({ files: [] });
    }
    
    const files = await fs.readdir(testsDir);
    const testFiles = files
      .filter(file => file.endsWith('.spec.js') || file.endsWith('.spec.ts') || file.endsWith('.test.js') || file.endsWith('.test.ts'))
      .map(file => ({
        name: file,
        path: `tests/${file}`
      }));
    
    res.json({ files: testFiles });
  } catch (error) {
    console.error('Error reading test files:', error);
    res.status(500).json({ error: error.message });
  }
});

// Run tests endpoint
app.post('/api/run-tests', async (req, res) => {
  if (isTestRunning) {
    return res.status(409).json({ error: 'Tests are already running' });
  }

  const { testFile, browser } = req.body;
  
  try {
    isTestRunning = true;
    io.emit('testStarted', { timestamp: new Date().toISOString() });
    
    let command = 'npx playwright test';
    if (testFile) command += ` ${testFile}`;
    if (browser) command += ` --project=${browser}`;
    command += ' --reporter=json';

    currentTestProcess = exec(command, { cwd: __dirname });
    
    let output = '';
    let errorOutput = '';

    currentTestProcess.stdout.on('data', (data) => {
      output += data;
      io.emit('testOutput', { data: data.toString(), type: 'stdout' });
    });

    currentTestProcess.stderr.on('data', (data) => {
      errorOutput += data;
      io.emit('testOutput', { data: data.toString(), type: 'stderr' });
    });

    currentTestProcess.on('close', async (code) => {
      isTestRunning = false;
      currentTestProcess = null;
      
      try {
        // Parse test results
        const resultsPath = path.join(__dirname, 'test-results');
        const reportPath = path.join(resultsPath, 'results.json');
        
        let parsedResults = null;
        if (await fs.pathExists(reportPath)) {
          const resultsContent = await fs.readFile(reportPath, 'utf8');
          parsedResults = JSON.parse(resultsContent);
        }

        const testResult = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          exitCode: code,
          success: code === 0,
          output,
          errorOutput,
          results: parsedResults,
          duration: null
        };

        testResults.unshift(testResult);
        // Keep only last 50 results
        testResults = testResults.slice(0, 50);

        io.emit('testCompleted', testResult);
        
      } catch (error) {
        console.error('Error processing test results:', error);
        io.emit('testError', { error: error.message });
      }
    });

    res.json({ message: 'Tests started successfully' });
    
  } catch (error) {
    isTestRunning = false;
    currentTestProcess = null;
    res.status(500).json({ error: error.message });
  }
});

// Stop running tests
app.post('/api/stop-tests', (req, res) => {
  if (!isTestRunning || !currentTestProcess) {
    return res.status(400).json({ error: 'No tests are currently running' });
  }

  try {
    // Kill the test process
    currentTestProcess.kill('SIGTERM');
    
    // Force kill after 5 seconds if it doesn't stop gracefully
    setTimeout(() => {
      if (currentTestProcess && !currentTestProcess.killed) {
        currentTestProcess.kill('SIGKILL');
      }
    }, 5000);

    isTestRunning = false;
    currentTestProcess = null;
    
    io.emit('testStopped', { timestamp: new Date().toISOString() });
    
    res.json({ message: 'Tests stopped successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get HTML report
app.get('/api/report/:id', async (req, res) => {
  try {
    const reportPath = path.join(__dirname, 'playwright-report', 'index.html');
    if (await fs.pathExists(reportPath)) {
      res.sendFile(reportPath);
    } else {
      res.status(404).json({ error: 'Report not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Clear test results
app.delete('/api/results', (req, res) => {
  testResults = [];
  res.json({ message: 'Results cleared' });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.emit('initialData', {
    results: testResults,
    isRunning: isTestRunning
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Playwright E2E Dashboard running on http://localhost:${PORT}`);
  console.log(`📊 Test results and reports available at the dashboard`);
});
