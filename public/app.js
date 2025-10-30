// Initialize Lucide icons
lucide.createIcons();

// Socket.io connection
const socket = io();

// DOM elements
const runAllBtn = document.getElementById('run-all-btn');
const runSelectedBtn = document.getElementById('run-selected-btn');
const selectAllBtn = document.getElementById('select-all-btn');
const deselectAllBtn = document.getElementById('deselect-all-btn');
const refreshTestsBtn = document.getElementById('refresh-tests-btn');
const viewHistoryBtn = document.getElementById('view-history-btn');
const stopTestsBtn = document.getElementById('stop-tests-btn');
const browserSelect = document.getElementById('browser-select');
const selectAllCheckbox = document.getElementById('select-all-checkbox');
const testsList = document.getElementById('tests-list');
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');

// Sections
const testsSection = document.getElementById('tests-section');
const progressSection = document.getElementById('progress-section');
const resultsSection = document.getElementById('results-section');
const traceSection = document.getElementById('trace-section');
const historySection = document.getElementById('history-section');

// Progress elements
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const currentlyRunning = document.getElementById('currently-running');
const executionLogs = document.getElementById('execution-logs');

// Results elements
const passedCount = document.getElementById('passed-count');
const failedCount = document.getElementById('failed-count');
const skippedCount = document.getElementById('skipped-count');
const totalCount = document.getElementById('total-count');
const duration = document.getElementById('duration');
const resultsList = document.getElementById('results-list');

// Media elements
const traceViewer = document.getElementById('trace-viewer');
const openTraceBtn = document.getElementById('open-trace-btn');
const closeTraceBtn = document.getElementById('close-trace-btn');
const closeHistoryBtn = document.getElementById('close-history-btn');
const historyContainer = document.getElementById('history-container');

let isTestRunning = false;
let testResults = [];

// Event listeners
runAllBtn.addEventListener('click', () => runTests('all'));
runSelectedBtn.addEventListener('click', () => runTests('selected'));
selectAllBtn.addEventListener('click', selectAllTests);
deselectAllBtn.addEventListener('click', deselectAllTests);
refreshTestsBtn.addEventListener('click', loadTestFiles);
viewHistoryBtn.addEventListener('click', showHistory);
stopTestsBtn.addEventListener('click', stopTests);
selectAllCheckbox.addEventListener('change', toggleAllTests);
closeTraceBtn.addEventListener('click', () => hideSection('trace'));
closeHistoryBtn.addEventListener('click', () => hideSection('history'));

// Socket event listeners
socket.on('connect', () => {
    updateStatus('connected', 'Connecté');
});

socket.on('disconnect', () => {
    updateStatus('disconnected', 'Déconnecté');
});

socket.on('initialData', (data) => {
    testResults = data.results || [];
    isTestRunning = data.isRunning || false;
    updateUI();
});

socket.on('testStarted', (data) => {
    isTestRunning = true;
    updateStatus('running', 'Tests en cours...');
    showProgress();
    clearLogs();
    updateUI();
});

socket.on('testOutput', (data) => {
    appendLog(data.data, data.type);
});

socket.on('testCompleted', (result) => {
    isTestRunning = false;
    testResults.unshift(result);
    updateStatus('connected', 'Connecté');
    showResults(result);
    hideProgress();
    updateUI();
});

socket.on('testError', (error) => {
    isTestRunning = false;
    updateStatus('error', 'Erreur');
    console.error('Test error:', error);
    hideProgress();
    updateUI();
});

socket.on('testStopped', (data) => {
    isTestRunning = false;
    updateStatus('connected', 'Tests arrêtés');
    hideProgress();
    updateUI();
});

// Functions
function updateStatus(status, text) {
    statusText.textContent = text;
    statusIndicator.className = 'w-3 h-3 rounded-full ';
    
    switch(status) {
        case 'connected':
            statusIndicator.className += 'bg-green-400';
            break;
        case 'disconnected':
            statusIndicator.className += 'bg-red-400';
            break;
        case 'running':
            statusIndicator.className += 'bg-yellow-400 animate-pulse';
            break;
        case 'error':
            statusIndicator.className += 'bg-red-400';
            break;
        default:
            statusIndicator.className += 'bg-gray-400';
    }
}

function updateUI() {
    // Update button states
    runAllBtn.disabled = isTestRunning;
    runSelectedBtn.disabled = isTestRunning;
    stopTestsBtn.disabled = !isTestRunning;
    
    if (isTestRunning) {
        runAllBtn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 mr-2 animate-spin"></i>Tests en cours...';
        runSelectedBtn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 mr-2 animate-spin"></i>Tests en cours...';
        stopTestsBtn.innerHTML = '<i data-lucide="square" class="w-4 h-4 mr-2"></i>⏹️ Arrêter les tests';
    } else {
        runAllBtn.innerHTML = '<i data-lucide="play" class="w-4 h-4 mr-2"></i>Lancer tous les tests';
        runSelectedBtn.innerHTML = '<i data-lucide="play-circle" class="w-4 h-4 mr-2"></i>Lancer les tests sélectionnés';
        stopTestsBtn.innerHTML = '<i data-lucide="square" class="w-4 h-4 mr-2"></i>⏹️ Arrêter les tests';
    }
    
    lucide.createIcons();
}

// Legacy functions - kept for compatibility but not used in new UI

async function runTests(mode = 'all', specificTest = null) {
    if (isTestRunning) return;
    
    let testFile = '';
    const browser = browserSelect.value;
    
    // Determine which tests to run based on mode
    switch (mode) {
        case 'all':
            testFile = ''; // Run all tests
            break;
        case 'selected':
            const selectedTests = Array.from(document.querySelectorAll('.test-checkbox:checked'))
                .map(cb => cb.value);
            if (selectedTests.length === 0) {
                alert('Aucun test sélectionné');
                return;
            }
            testFile = selectedTests.join(' '); // Multiple test files
            break;
        case 'single':
            testFile = specificTest;
            break;
    }
    
    try {
        const response = await fetch('/api/run-tests', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ testFile, browser })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }
        
    } catch (error) {
        alert('Erreur lors du lancement des tests: ' + error.message);
    }
}

async function clearResults() {
    if (confirm('Are you sure you want to clear all test results?')) {
        try {
            const response = await fetch('/api/results', {
                method: 'DELETE'
            });
            
            if (response.ok) {
                testResults = [];
                updateUI();
            }
        } catch (error) {
            alert('Error clearing results: ' + error.message);
        }
    }
}

// Old render functions replaced by new table-based rendering

function viewReport(resultId) {
    window.open(`/api/report/${resultId}`, '_blank');
}

// Load test files function
async function loadTestFiles() {
    try {
        const response = await fetch('/api/test-files');
        const data = await response.json();
        
        // Clear existing tests
        testsList.innerHTML = '';
        
        // Add test files as table rows
        data.files.forEach((file, index) => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-6 py-4">
                    <input type="checkbox" class="test-checkbox w-4 h-4 text-blue-600" value="${file.path}" id="test-${index}">
                </td>
                <td class="px-6 py-4 font-medium text-gray-900">${file.name.replace(/\.(spec|test)\.(js|ts)$/, '')}</td>
                <td class="px-6 py-4 text-gray-500">${file.name}</td>
                <td class="px-6 py-4 text-gray-500">Test automatisé Playwright</td>
                <td class="px-6 py-4">
                    <button onclick="runSingleTest('${file.path}')" class="text-blue-600 hover:text-blue-900 text-sm">
                        <i data-lucide="play" class="w-4 h-4 inline mr-1"></i>
                        Lancer
                    </button>
                </td>
            `;
            testsList.appendChild(row);
        });
        
        lucide.createIcons();
        
    } catch (error) {
        console.error('Error loading test files:', error);
    }
}

// New UI functions
function selectAllTests() {
    const checkboxes = document.querySelectorAll('.test-checkbox');
    checkboxes.forEach(cb => cb.checked = true);
    selectAllCheckbox.checked = true;
}

function deselectAllTests() {
    const checkboxes = document.querySelectorAll('.test-checkbox');
    checkboxes.forEach(cb => cb.checked = false);
    selectAllCheckbox.checked = false;
}

function toggleAllTests() {
    const checkboxes = document.querySelectorAll('.test-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAllCheckbox.checked);
}

function showProgress() {
    progressSection.classList.remove('hidden');
    progressBar.value = 0;
    progressText.textContent = '0%';
    currentlyRunning.textContent = '';
}

function hideProgress() {
    setTimeout(() => {
        progressSection.classList.add('hidden');
    }, 3000);
}

function clearLogs() {
    executionLogs.textContent = '';
}

function appendLog(data, type) {
    const logElement = executionLogs;
    const span = document.createElement('span');
    span.textContent = data;
    
    if (type === 'stderr') {
        span.className = 'text-red-400';
    }
    
    logElement.appendChild(span);
    logElement.scrollTop = logElement.scrollHeight;
}

function showResults(result) {
    resultsSection.classList.remove('hidden');
    
    // Update summary counts
    const passed = testResults.filter(r => r.success).length;
    const failed = testResults.length - passed;
    
    passedCount.textContent = `${passed} passés`;
    failedCount.textContent = `${failed} échoués`;
    totalCount.textContent = `${testResults.length} total`;
    
    if (result.duration) {
        duration.textContent = `Durée: ${result.duration}ms`;
    }
    
    renderResultsTable();
}

function renderResultsTable() {
    if (testResults.length === 0) {
        resultsList.innerHTML = `
            <tr>
                <td colspan="7" class="px-6 py-8 text-center text-gray-500">
                    Aucun résultat de test disponible
                </td>
            </tr>
        `;
        return;
    }
    
    resultsList.innerHTML = testResults.map(result => {
        const timestamp = new Date(result.timestamp).toLocaleString('fr-FR');
        const statusClass = result.success ? 'text-green-600' : 'text-red-600';
        const statusIcon = result.success ? 'check-circle' : 'x-circle';
        const statusText = result.success ? 'Passé' : 'Échoué';
        
        return `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4">
                    <span class="${statusClass} flex items-center">
                        <i data-lucide="${statusIcon}" class="w-4 h-4 mr-1"></i>
                        ${statusText}
                    </span>
                </td>
                <td class="px-6 py-4 font-medium text-gray-900">Test ${result.id}</td>
                <td class="px-6 py-4 text-gray-500">-</td>
                <td class="px-6 py-4 text-gray-500">Test automatisé</td>
                <td class="px-6 py-4 text-gray-500">${result.duration || 'N/A'}</td>
                <td class="px-6 py-4">
                    <button onclick="viewTrace(${result.id})" class="text-blue-600 hover:text-blue-900 text-sm mr-2">
                        <i data-lucide="eye" class="w-4 h-4 inline mr-1"></i>
                        Voir rapport
                    </button>
                    <button onclick="toggleOutput(${result.id})" class="text-gray-600 hover:text-gray-900 text-sm">
                        <i data-lucide="terminal" class="w-4 h-4 inline mr-1"></i>
                        Logs
                    </button>
                </td>
            </tr>
        `;
    }).join('');
    
    lucide.createIcons();
}

function hideSection(section) {
    const sections = {
        'trace': traceSection,
        'history': historySection
    };
    
    if (sections[section]) {
        sections[section].classList.add('hidden');
    }
}

function showHistory() {
    historySection.classList.remove('hidden');
    renderHistory();
}

function renderHistory() {
    if (testResults.length === 0) {
        historyContainer.innerHTML = `
            <div class="text-center text-gray-500 py-8">
                <i data-lucide="history" class="w-12 h-12 mx-auto mb-4 text-gray-400"></i>
                <p>Aucun historique d'exécution disponible</p>
                <p class="text-sm mt-2">Lancez des tests pour voir l'historique ici</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    // Group results by date
    const groupedResults = testResults.reduce((groups, result) => {
        const date = new Date(result.timestamp).toLocaleDateString('fr-FR');
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(result);
        return groups;
    }, {});

    let historyHtml = '';
    
    Object.keys(groupedResults).sort((a, b) => new Date(b) - new Date(a)).forEach(date => {
        const dayResults = groupedResults[date];
        const totalTests = dayResults.length;
        const passedTests = dayResults.filter(r => r.success).length;
        const failedTests = totalTests - passedTests;
        
        historyHtml += `
            <div class="mb-6 border border-gray-200 rounded-lg overflow-hidden">
                <div class="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold text-gray-800">📅 ${date}</h3>
                        <div class="flex gap-2 text-sm">
                            <span class="px-2 py-1 bg-green-100 text-green-800 rounded">${passedTests} passés</span>
                            <span class="px-2 py-1 bg-red-100 text-red-800 rounded">${failedTests} échoués</span>
                            <span class="px-2 py-1 bg-gray-100 text-gray-800 rounded">${totalTests} total</span>
                        </div>
                    </div>
                </div>
                <div class="divide-y divide-gray-200">
        `;
        
        dayResults.forEach(result => {
            const time = new Date(result.timestamp).toLocaleTimeString('fr-FR');
            const statusClass = result.success ? 'text-green-600' : 'text-red-600';
            const statusIcon = result.success ? 'check-circle' : 'x-circle';
            const statusText = result.success ? 'Passé' : 'Échoué';
            
            historyHtml += `
                <div class="p-4 hover:bg-gray-50">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-3">
                            <span class="${statusClass}">
                                <i data-lucide="${statusIcon}" class="w-5 h-5"></i>
                            </span>
                            <div>
                                <div class="font-medium text-gray-900">Exécution #${result.id}</div>
                                <div class="text-sm text-gray-500">🕒 ${time}</div>
                            </div>
                        </div>
                        <div class="flex items-center space-x-4">
                            <span class="text-sm text-gray-500">
                                Durée: ${result.duration ? Math.round(result.duration) + 'ms' : 'N/A'}
                            </span>
                            <span class="px-2 py-1 text-xs rounded ${result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                                ${statusText}
                            </span>
                            <div class="flex space-x-2">
                                <button onclick="viewHistoryDetails(${result.id})" class="text-blue-600 hover:text-blue-800 text-sm">
                                    <i data-lucide="eye" class="w-4 h-4 inline mr-1"></i>
                                    Détails
                                </button>
                                <button onclick="viewTrace(${result.id})" class="text-purple-600 hover:text-purple-800 text-sm">
                                    <i data-lucide="file-text" class="w-4 h-4 inline mr-1"></i>
                                    Rapport
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        historyHtml += `
                </div>
            </div>
        `;
    });
    
    historyContainer.innerHTML = `
        <div class="mb-4 flex items-center justify-between">
            <div class="text-sm text-gray-600">
                📊 Total: ${testResults.length} exécutions
            </div>
            <button onclick="clearHistory()" class="text-red-600 hover:text-red-800 text-sm">
                <i data-lucide="trash-2" class="w-4 h-4 inline mr-1"></i>
                Vider l'historique
            </button>
        </div>
        ${historyHtml}
    `;
    
    lucide.createIcons();
}

function viewHistoryDetails(resultId) {
    const result = testResults.find(r => r.id === resultId);
    if (!result) return;
    
    const detailsHtml = `
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="closeHistoryDetails(event)">
            <div class="bg-white rounded-lg p-6 max-w-4xl max-h-[80vh] overflow-auto m-4" onclick="event.stopPropagation()">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xl font-semibold">Détails de l'exécution #${result.id}</h3>
                    <button onclick="closeHistoryDetails()" class="text-gray-500 hover:text-gray-700">
                        <i data-lucide="x" class="w-6 h-6"></i>
                    </button>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Timestamp</label>
                        <p class="text-sm text-gray-900">${new Date(result.timestamp).toLocaleString('fr-FR')}</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Statut</label>
                        <p class="text-sm ${result.success ? 'text-green-600' : 'text-red-600'}">${result.success ? 'Passé' : 'Échoué'}</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Code de sortie</label>
                        <p class="text-sm text-gray-900">${result.exitCode}</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Durée</label>
                        <p class="text-sm text-gray-900">${result.duration ? Math.round(result.duration) + 'ms' : 'N/A'}</p>
                    </div>
                </div>
                
                ${result.output ? `
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Sortie standard</label>
                        <pre class="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-auto max-h-64">${result.output}</pre>
                    </div>
                ` : ''}
                
                ${result.errorOutput ? `
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Erreurs</label>
                        <pre class="bg-red-900 text-red-200 p-4 rounded-lg text-sm overflow-auto max-h-64">${result.errorOutput}</pre>
                    </div>
                ` : ''}
                
                <div class="flex justify-end space-x-2">
                    <button onclick="closeHistoryDetails()" class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
                        Fermer
                    </button>
                    <button onclick="viewTrace(${result.id}); closeHistoryDetails();" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                        Voir le rapport
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', detailsHtml);
    lucide.createIcons();
}

function closeHistoryDetails(event) {
    if (event && event.target !== event.currentTarget) return;
    const modal = document.querySelector('.fixed.inset-0');
    if (modal) {
        modal.remove();
    }
}

async function clearHistory() {
    if (confirm('Êtes-vous sûr de vouloir vider tout l\'historique des exécutions ?')) {
        try {
            const response = await fetch('/api/results', {
                method: 'DELETE'
            });
            
            if (response.ok) {
                testResults = [];
                renderHistory();
                // Also update results section if visible
                if (!resultsSection.classList.contains('hidden')) {
                    showResults({ success: true, duration: 0 });
                }
            }
        } catch (error) {
            alert('Erreur lors de la suppression de l\'historique: ' + error.message);
        }
    }
}

function viewTrace(resultId) {
    traceSection.classList.remove('hidden');
    traceViewer.src = `/api/report/${resultId}`;
}

function runSingleTest(testPath) {
    runTests('single', testPath);
}

// Stop running tests
async function stopTests() {
    if (!isTestRunning) return;
    
    try {
        const response = await fetch('/api/stop-tests', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            console.log('Stop request sent');
            updateStatus('connected', 'Arrêt demandé...');
        } else {
            const error = await response.json();
            throw new Error(error.error);
        }
        
    } catch (error) {
        console.error('Error stopping tests:', error);
        alert('Erreur lors de l\'arrêt des tests: ' + error.message);
    }
}

// Add toggleOutput function for logs button
function toggleOutput(resultId) {
    const result = testResults.find(r => r.id === resultId);
    if (result) {
        const outputHtml = `
            <div class="mt-4 p-4 bg-gray-900 text-green-400 rounded-lg">
                <h4 class="text-white mb-2">Sortie du test:</h4>
                <pre class="text-sm overflow-auto max-h-64">${result.output || 'Aucune sortie disponible'}</pre>
                ${result.errorOutput ? `
                    <h4 class="text-red-400 mt-4 mb-2">Erreurs:</h4>
                    <pre class="text-sm text-red-300 overflow-auto max-h-64">${result.errorOutput}</pre>
                ` : ''}
            </div>
        `;
        
        // Find the row and toggle output
        const row = document.querySelector(`button[onclick="toggleOutput(${resultId})"]`).closest('tr');
        const existingOutput = row.nextElementSibling;
        
        if (existingOutput && existingOutput.classList.contains('output-row')) {
            existingOutput.remove();
        } else {
            const outputRow = document.createElement('tr');
            outputRow.className = 'output-row';
            outputRow.innerHTML = `<td colspan="6">${outputHtml}</td>`;
            row.parentNode.insertBefore(outputRow, row.nextSibling);
        }
    }
}

// Initialize
updateUI();
loadTestFiles();
