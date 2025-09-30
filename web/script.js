// Global variables
let students = [];
let currentTab = 'students';

// DOM Elements
const addStudentBtn = document.getElementById('addStudentBtn');
const addGradeBtn = document.getElementById('addGradeBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const backupDataBtn = document.getElementById('backupDataBtn');

// Modal elements
const addStudentModal = document.getElementById('addStudentModal');
const addGradeModal = document.getElementById('addGradeModal');
const studentDetailsModal = document.getElementById('studentDetailsModal');

// Tab elements
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    loadFromLocalStorage();
    updateStats();
    renderStudents();
    setupEventListeners();
    
    // If analytics tab is active on load, generate performance summary
    if (currentTab === 'analytics') {
        generatePerformanceSummary();
    }
});

function setupEventListeners() {
    // Button event listeners
    addStudentBtn.addEventListener('click', openAddStudentModal);
    addGradeBtn.addEventListener('click', openAddGradeModal);
    exportBtn.addEventListener('click', exportData);
    importBtn.addEventListener('click', importData);
    clearDataBtn.addEventListener('click', clearAllData);
    backupDataBtn.addEventListener('click', backupData);

    // Tab event listeners
    tabButtons.forEach(button => {
        button.addEventListener('click', switchTab);
    });

    // Modal close buttons
    const closeButtons = document.querySelectorAll('.close');
    closeButtons.forEach(button => {
        button.addEventListener('click', closeModal);
    });

    // Form submissions
    document.getElementById('addStudentForm').addEventListener('submit', addStudent);
    document.getElementById('addGradeForm').addEventListener('submit', addGrade);

    // Search and filter
    document.getElementById('searchInput').addEventListener('input', searchStudents);
    document.getElementById('filterSelect').addEventListener('change', filterStudents);
}

function openAddStudentModal() {
    addStudentModal.style.display = 'block';
}

function openAddGradeModal() {
    populateStudentDropdown();
    addGradeModal.style.display = 'block';
}

function closeModal(modal) {
    modal.style.display = 'none';
}

function addStudent(e) {
    e.preventDefault();
    const name = document.getElementById('studentName').value;
    const id = document.getElementById('studentId').value || generateStudentId();
    const email = document.getElementById('studentEmail').value;
    const initialGrade = parseFloat(document.getElementById('initialGrade').value) || null;

    const newStudent = {
        id: id,
        name: name,
        email: email,
        grades: initialGrade ? [{ value: initialGrade, category: 'initial' }] : []
    };

    students.push(newStudent);
    saveToLocalStorage();
    updateStats();
    renderStudents();
    closeModal(addStudentModal);
    showNotification('Student added successfully!', 'success');
    resetForm('addStudentForm');
}

function addGrade(e) {
    e.preventDefault();
    const studentId = document.getElementById('gradeStudent').value;
    const gradeValue = parseFloat(document.getElementById('gradeValue').value);
    const category = document.getElementById('gradeCategory').value;
    const description = document.getElementById('gradeDescription').value;

    const student = students.find(s => s.id === studentId);
    if (student) {
        student.grades.push({
            value: gradeValue,
            category: category,
            description: description
        });
        
        saveToLocalStorage();
        updateStats();
        renderStudents();
        closeModal(addGradeModal);
        showNotification('Grade added successfully!', 'success');
        resetForm('addGradeForm');
    }
}

function populateStudentDropdown() {
    const dropdown = document.getElementById('gradeStudent');
    dropdown.innerHTML = '<option value="">Select a student...</option>';
    
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.id})`;
        dropdown.appendChild(option);
    });
}

function generateStudentId() {
    return 'S' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
}

function updateStats() {
    const totalStudents = students.length;
    let classAverage = 0;
    let highestGrade = 0;
    let lowestGrade = 100;

    if (totalStudents > 0) {
        const allGrades = students.flatMap(s => s.grades.map(g => g.value));
        classAverage = allGrades.reduce((sum, grade) => sum + grade, 0) / allGrades.length;
        highestGrade = Math.max(...allGrades);
        lowestGrade = Math.min(...allGrades);
    }

    document.getElementById('totalStudents').textContent = totalStudents;
    document.getElementById('classAverage').textContent = classAverage.toFixed(2);
    document.getElementById('highestGrade').textContent = highestGrade.toFixed(2);
    document.getElementById('lowestGrade').textContent = lowestGrade.toFixed(2);
}

function renderStudents() {
    const container = document.getElementById('studentsContainer');
    container.innerHTML = '';

    students.forEach(student => {
        const card = document.createElement('div');
        card.className = 'student-card';
        
        const latestGrade = student.grades.length > 0 
            ? student.grades[student.grades.length - 1].value 
            : 'N/A';
        
        const gradeClass = getGradeClass(latestGrade);
        
        card.innerHTML = `
            <h3>${student.name}</h3>
            <div class="student-info">
                <p>ID: ${student.id}</p>
                <p>Email: ${student.email || 'Not provided'}</p>
            </div>
            <div class="student-grade ${gradeClass}">
                Latest Grade: ${latestGrade}
            </div>
            <div class="student-actions">
                <button class="view-btn" onclick="viewStudent('${student.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="edit-btn" onclick="editStudent('${student.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="delete-btn" onclick="deleteStudent('${student.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        
        container.appendChild(card);
    });
}

function getGradeClass(grade) {
    if (grade === 'N/A') return '';
    if (grade >= 90) return 'grade-a';
    if (grade >= 80) return 'grade-b';
    if (grade >= 70) return 'grade-c';
    if (grade >= 60) return 'grade-d';
    return 'grade-f';
}

function viewStudent(id) {
    const student = students.find(s => s.id === id);
    if (student) {
        const modalContent = document.getElementById('studentDetailsContent');
        modalContent.innerHTML = `
            <h3>${student.name}</h3>
            <p>ID: ${student.id}</p>
            <p>Email: ${student.email || 'Not provided'}</p>
            
            <h4>Grades:</h4>
            <ul>
                ${student.grades.map(grade => `
                    <li>
                        ${grade.value} (${grade.category}: ${grade.description || 'No description'})
                    </li>
                `).join('')}
            </ul>
        `;
        
        studentDetailsModal.style.display = 'block';
    }
}

function editStudent(id) {
    showNotification('Edit functionality coming soon!', 'info');
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== id);
        saveToLocalStorage();
        updateStats();
        renderStudents();
        showNotification('Student deleted successfully!', 'success');
    }
}

function switchTab(event) {
    const targetTab = event.target.getAttribute('data-tab');
    
    // Update active tab button
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show corresponding tab pane
    tabPanes.forEach(pane => pane.classList.remove('active'));
    document.getElementById(targetTab).classList.add('active');
    
    currentTab = targetTab;
    
    // If switching to analytics tab, initialize charts AND generate summary
    if (targetTab === 'analytics') {
        initCharts(); // Existing chart initialization
        generatePerformanceSummary(); // Call performance summary generation
    }
}

function searchStudents() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredStudents = students.filter(student => 
        student.name.toLowerCase().includes(searchTerm) ||
        student.id.toLowerCase().includes(searchTerm)
    );
    
    renderFilteredStudents(filteredStudents);
}

function filterStudents() {
    const filterValue = document.getElementById('filterSelect').value;
    let filteredStudents = [...students];
    
    if (filterValue !== 'all') {
        filteredStudents = students.filter(student => {
            const latestGrade = student.grades.length > 0 
                ? student.grades[student.grades.length - 1].value 
                : 0;
            
            switch(filterValue) {
                case 'a': return latestGrade >= 90;
                case 'b': return latestGrade >= 80 && latestGrade < 90;
                case 'c': return latestGrade >= 70 && latestGrade < 80;
                case 'd': return latestGrade >= 60 && latestGrade < 70;
                case 'f': return latestGrade < 60;
                default: return true;
            }
        });
    }
    
    renderFilteredStudents(filteredStudents);
}

function renderFilteredStudents(studentsList) {
    const container = document.getElementById('studentsContainer');
    container.innerHTML = '';
    
    studentsList.forEach(student => {
        const card = document.createElement('div');
        card.className = 'student-card';
        
        const latestGrade = student.grades.length > 0 
            ? student.grades[student.grades.length - 1].value 
            : 'N/A';
        
        const gradeClass = getGradeClass(latestGrade);
        
        card.innerHTML = `
            <h3>${student.name}</h3>
            <div class="student-info">
                <p>ID: ${student.id}</p>
                <p>Email: ${student.email || 'Not provided'}</p>
            </div>
            <div class="student-grade ${gradeClass}">
                Latest Grade: ${latestGrade}
            </div>
            <div class="student-actions">
                <button class="view-btn" onclick="viewStudent('${student.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="edit-btn" onclick="editStudent('${student.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="delete-btn" onclick="deleteStudent('${student.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
           </div>
        `;
        
        container.appendChild(card);
    });
}

function initCharts() {
    // Grade distribution chart
    const gradeCtx = document.getElementById('gradeDistributionChart').getContext('2d');
    const gradeLabels = ['A', 'B', 'C', 'D', 'F'];
    const gradeCounts = [0, 0, 0, 0, 0];
    
    students.forEach(student => {
        const latestGrade = student.grades.length > 0 
            ? student.grades[student.grades.length - 1].value 
            : 0;
        
        if (latestGrade >= 90) gradeCounts[0]++;
        else if (latestGrade >= 80) gradeCounts[1]++;
        else if (latestGrade >= 70) gradeCounts[2]++;
        else if (latestGrade >= 60) gradeCounts[3]++;
        else gradeCounts[4]++;
    });
    
    new Chart(gradeCtx, {
        type: 'pie',
        data: {
            labels: gradeLabels,
            datasets: [{
                data: gradeCounts,
                backgroundColor: [
                    '#28a745',
                    '#20c997',
                    '#17a2b8',
                    '#ffc107',
                    '#dc3545'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    
    // Performance trends chart
    const trendCtx = document.getElementById('performanceTrendsChart').getContext('2d');
    
    new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Class Average',
                data: [78, 82, 85, 88],
                borderColor: '#4a6bdf',
                fill: false
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function exportData() {
    const dataStr = JSON.stringify(students, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_grades.json';
    a.click();
    
    URL.revokeObjectURL(url);
    showNotification('Data exported successfully!', 'success');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedData = JSON.parse(e.target.result);
                    students = importedData;
                    saveToLocalStorage();
                    updateStats();
                    renderStudents();
                    showNotification('Data imported successfully!', 'success');
                } catch (error) {
                    showNotification('Error importing data. Please check the file format.', 'error');
                }
            };
            reader.readAsText(file);
        }
    };
    
    input.click();
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        students = [];
        localStorage.removeItem('students');
        updateStats();
        renderStudents();
        showNotification('All data cleared successfully!', 'success');
    }
}

function backupData() {
    const dataStr = JSON.stringify(students, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_grades_backup.json';
    a.click();
    
    URL.revokeObjectURL(url);
    showNotification('Data backed up successfully!', 'success');
}

function saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(students));
}

function loadFromLocalStorage() {
    const storedStudents = localStorage.getItem('students');
    if (storedStudents) {
        students = JSON.parse(storedStudents);
    }
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    const messageElement = document.getElementById('notificationMessage');
    
    messageElement.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

function resetForm(formId) {
    document.getElementById(formId).reset();
}

// Close modals when clicking outside
window.onclick = function(event) {
    if (event.target === addStudentModal) {
        closeModal(addStudentModal);
    }
    if (event.target === addGradeModal) {
        closeModal(addGradeModal);
    }
    if (event.target === studentDetailsModal) {
        closeModal(studentDetailsModal);
    }
};

// Helper functions for performance summary
function generatePerformanceSummary() {
    const analyticsContent = document.getElementById('analyticsContent');
    
    if (students.length === 0) {
        analyticsContent.innerHTML = '<p>No student data available.</p>';
        return;
    }
    
    // Calculate statistics
    const totalStudents = students.length;
    const allGrades = students.flatMap(s => s.grades.map(g => g.value));
    const avgGrade = allGrades.reduce((sum, grade) => sum + grade, 0) / allGrades.length;
    const medianGrade = calculateMedian(allGrades);
    const stdDeviation = calculateStandardDeviation(allGrades);
    const passingRate = (allGrades.filter(g => g >= 60).length / allGrades.length) * 100;
    
    // Grade distribution
    const gradeDistribution = {
        'A': allGrades.filter(g => g >= 90).length,
        'B': allGrades.filter(g => g >= 80 && g < 90).length,
        'C': allGrades.filter(g => g >= 70 && g < 80).length,
        'D': allGrades.filter(g => g >= 60 && g < 70).length,
        'F': allGrades.filter(g => g < 60).length
    };
    
    // Identify struggling and excelling students
    const strugglingStudents = identifyStrugglingStudents();
    const excellingStudents = identifyExcellingStudents();
    
    // Generate HTML content
    analyticsContent.innerHTML = `
        <div class="summary-header">
            <h3>Performance Overview</h3>
            <p>Comprehensive analysis of class performance and student progress</p>
        </div>
        
        <div class="stats-cards">
            <div class="stat-card">
                <div class="stat-icon">📊</div>
                <div class="stat-value">${avgGrade.toFixed(1)}</div>
                <div class="stat-label">Class Average</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-icon">🎯</div>
                <div class="stat-value">${medianGrade.toFixed(1)}</div>
                <div class="stat-label">Median Grade</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-icon">📈</div>
                <div class="stat-value">${stdDeviation.toFixed(1)}</div>
                <div class="stat-label">Std Deviation</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-icon">✅</div>
                <div class="stat-value">${passingRate.toFixed(1)}%</div>
                <div class="stat-label">Passing Rate</div>
            </div>
        </div>
        
        <div class="charts-row">
            <div class="chart-card">
                <h4>Grade Distribution</h4>
                <canvas id="gradeDistributionChart"></canvas>
            </div>
            
            <div class="chart-card">
                <h4>Performance Trends</h4>
                <canvas id="performanceTrendsChart"></canvas>
            </div>
        </div>
        
        <div class="insights-section">
            <h4>Key Insights</h4>
            
            <div class="insight-group">
                <h5>🏆 Top Performers</h5>
                <ul>
                    ${excellingStudents.map(student => 
                        `<li>${student.name}: ${calculateStudentAverage(student).toFixed(1)}</li>`
                    ).join('')}
                </ul>
            </div>
            
            <div class="insight-group">
                <h5>⚠️ Students Needing Support</h5>
                <ul>
                    ${strugglingStudents.map(student => 
                        `<li>${student.name}: ${calculateStudentAverage(student).toFixed(1)}</li>`
                    ).join('')}
                </ul>
            </div>
            
            <div class="insight-group">
                <h5>📉 Improvement Opportunities</h5>
                <p>Average improvement potential: ${calculateImprovementPotential().toFixed(1)} points</p>
            </div>
        </div>
    `;
    
    // Render charts after content is added
    setTimeout(() => {
        renderEnhancedCharts();
    }, 100);
}

// Supporting utility functions
function calculateMedian(values) {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function calculateStandardDeviation(values) {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
}

function identifyStrugglingStudents() {
    return students
        .filter(student => calculateStudentAverage(student) < 65)
        .sort((a, b) => calculateStudentAverage(a) - calculateStudentAverage(b))
        .slice(0, 5); // Top 5 struggling students
}

function identifyExcellingStudents() {
    return students
        .filter(student => calculateStudentAverage(student) >= 85)
        .sort((a, b) => calculateStudentAverage(b) - calculateStudentAverage(a))
        .slice(0, 5); // Top 5 excelling students
}

function calculateImprovementPotential() {
    const below70 = allGrades.filter(g => g < 70);
    if (below70.length === 0) return 0;
    const averageBelow70 = below70.reduce((sum, val) => sum + val, 0) / below70.length;
    return 70 - averageBelow70; // Potential to reach passing grade
}

function renderEnhancedCharts() {
    // Grade distribution pie chart
    const gradeCtx = document.getElementById('gradeDistributionChart').getContext('2d');
    new Chart(gradeCtx, {
        type: 'pie',
        data: {
            labels: ['A', 'B', 'C', 'D', 'F'],
            datasets: [{
                data: [
                    allGrades.filter(g => g >= 90).length,
                    allGrades.filter(g => g >= 80 && g < 90).length,
                    allGrades.filter(g => g >= 70 && g < 80).length,
                    allGrades.filter(g => g >= 60 && g < 70).length,
                    allGrades.filter(g => g < 60).length
                ],
                backgroundColor: ['#28a745', '#20c997', '#17a2b8', '#ffc107', '#dc3545']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { callbacks: { label: context => `${context.label}: ${context.raw}` } }
            }
        }
    });

    // Performance trends line chart
    const trendCtx = document.getElementById('performanceTrendsChart').getContext('2d');
    new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Class Average',
                data: [78, 82, 85, 88],
                borderColor: '#4a6bdf',
                fill: false,
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });
}






function renderEnhancedCharts() {
    // Grade distribution pie chart (unchanged)
    const gradeCtx = document.getElementById('gradeDistributionChart').getContext('2d');
    new Chart(gradeCtx, {
        type: 'pie',
        data: {
            labels: ['A', 'B', 'C', 'D', 'F'],
            datasets: [{
                data: [
                    allGrades.filter(g => g >= 90).length,
                    allGrades.filter(g => g >= 80 && g < 90).length,
                    allGrades.filter(g => g >= 70 && g < 80).length,
                    allGrades.filter(g => g >= 60 && g < 70).length,
                    allGrades.filter(g => g < 60).length
                ],
                backgroundColor: ['#28a745', '#20c997', '#17a2b8', '#ffc107', '#dc3545']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { callbacks: { label: context => `${context.label}: ${context.raw}` } }
            }
        }
    });

    // ENHANCED Performance trends line chart
    const trendCtx = document.getElementById('performanceTrendsChart').getContext('2d');
    new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [
                {
                    label: 'Class Average',
                    data: [78, 82, 85, 88],
                    borderColor: '#4a6bdf',
                    backgroundColor: 'rgba(74, 107, 223, 0.1)',
                    borderWidth: 3,
                    pointBackgroundColor: '#4a6bdf',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Target (85)',
                    data: [85, 85, 85, 85],
                    borderColor: '#ffc107',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    tension: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 10,
                        callback: function(value) {
                            return value + '%';
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        boxWidth: 12,
                        padding: 15
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: {
                        size: 14
                    },
                    bodyFont: {
                        size: 13
                    },
                    padding: 12,
                    cornerRadius: 6,
                    displayColors: false
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}




