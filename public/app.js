// ============================================
// To-Do List Application - Fixed Version
// ============================================

const API_URL = 'http://localhost:3003/api/tasks';

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');

    // Wait a moment for everything to be ready
    setTimeout(function() {
        initializeApp();
    }, 100);
});

function initializeApp() {
    console.log('Initializing app...');

    // Get elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const tasksList = document.getElementById('tasksList');
    const toggleChartBtn = document.getElementById('toggleChartBtn');
    const chartSection = document.getElementById('chartSection');

    console.log('Elements found:', {
        taskInput: !!taskInput,
        addTaskBtn: !!addTaskBtn,
        tasksList: !!tasksList,
        toggleChartBtn: !!toggleChartBtn,
        chartSection: !!chartSection
    });

    if (!taskInput || !addTaskBtn || !tasksList) {
        console.error('Required elements not found!');
        alert('Error: Required elements not found!');
        return;
    }

    // Load existing tasks
    console.log('Loading tasks...');
    loadTasks();

    // Add task button click
    addTaskBtn.addEventListener('click', function() {
        console.log('Add button clicked!');
        addTask();
    });

    // Enter key press
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            console.log('Enter pressed!');
            addTask();
        }
    });

    // Chart toggle button
    if (toggleChartBtn && chartSection) {
        toggleChartBtn.addEventListener('click', async function() {
            const isHidden = !chartSection.classList.contains('showing');

            console.log('=== Chart toggle clicked ===');
            console.log('Is hidden:', isHidden);

            if (isHidden) {
                // Show chart section
                console.log('Showing chart section');
                chartSection.classList.add('showing');
                chartSection.style.display = 'block';
                toggleChartBtn.textContent = '📊 Hide Chart';

                // Wait a moment for Chart.js to potentially load
                setTimeout(async function() {
                    // Check Chart.js availability
                    console.log('Chart.js available:', typeof Chart !== 'undefined');
                    if (typeof Chart !== 'undefined') {
                        console.log('Chart.js version:', Chart.version);

                        // Get and display chart data
                        try {
                            const tasks = await fetchTasks();
                            const completed = tasks.filter(t => t.completed).length;
                            const pending = tasks.length - completed;

                            console.log('Tasks data:', { total: tasks.length, completed, pending });

                            if (tasks.length === 0) {
                                chartSection.innerHTML = '<p style="text-align: center; padding: 30px; color: #666;">📝 No tasks to display. Add some tasks first!</p>';
                                return;
                            }

                            // Clear chart section and recreate
                            chartSection.innerHTML = `
                                <h3 class="chart-title">📊 Task Distribution</h3>
                                <div class="chart-container">
                                    <canvas id="tasksChart"></canvas>
                                </div>
                            `;

                            // Wait for DOM to update then render chart
                            setTimeout(() => {
                                console.log('About to call updateChart');
                                updateChart(completed, pending);
                            }, 100);

                        } catch (error) {
                            console.error('Error:', error);
                            chartSection.innerHTML = '<p style="text-align: center; padding: 30px; color: #ff4757;">❌ Error loading chart: ' + error.message + '</p>';
                        }
                    } else {
                        console.error('Chart.js is NOT defined! Showing fallback...');
                        // Show fallback CSS chart
                        const tasks = await fetchTasks();
                        const completed = tasks.filter(t => t.completed).length;
                        const pending = tasks.length - completed;
                        showFallbackChart(completed, pending);
                    }
                }, 500); // Give Chart.js time to load

            } else {
                // Hide chart section
                console.log('Hiding chart section');
                chartSection.classList.remove('showing');
                chartSection.style.display = 'none';
                toggleChartBtn.textContent = '📊 Show Chart';

                // Clear any existing chart
                window.tasksChart = null;
            }
        });
    }

    console.log('App initialized!');
}

// ============================================
// API FUNCTIONS
// ============================================

async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        return tasks;
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return [];
    }
}

async function createTask(text) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            if (response.status === 409) {
                alert('Task already exists!');
                return null;
            }
            throw new Error('Failed to create task');
        }

        const newTask = await response.json();
        return newTask;
    } catch (error) {
        console.error('Error creating task:', error);
        alert('Unable to add task');
        return null;
    }
}

async function toggleTaskComplete(taskId) {
    try {
        const response = await fetch(`${API_URL}/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const updatedTask = await response.json();
        return updatedTask;
    } catch (error) {
        console.error('Error toggling task:', error);
        return null;
    }
}

async function deleteTask(taskId) {
    try {
        const response = await fetch(`${API_URL}/${taskId}`, {
            method: 'DELETE'
        });

        return response.ok;
    } catch (error) {
        console.error('Error deleting task:', error);
        return false;
    }
}

// ============================================
// TASK FUNCTIONS
// ============================================

async function loadTasks() {
    console.log('Loading tasks...');

    const tasks = await fetchTasks();
    const tasksList = document.getElementById('tasksList');
    const emptyState = document.getElementById('emptyState');

    if (!tasksList) {
        console.error('tasksList not found!');
        return;
    }

    console.log('Tasks fetched:', tasks.length);

    tasksList.innerHTML = '';

    if (tasks.length === 0) {
        // Show empty state
        if (emptyState) {
            emptyState.style.display = 'block';
        }
        tasksList.style.display = 'none';
    } else {
        // Hide empty state and show tasks
        if (emptyState) {
            emptyState.style.display = 'none';
        }
        tasksList.style.display = 'block';

        tasks.forEach(task => {
            displayTask(task);
        });
    }

    updateAnalytics(tasks);

    console.log('Tasks loaded and displayed:', tasks.length);
}

async function addTask() {
    console.log('addTask called');

    const taskInput = document.getElementById('taskInput');
    if (!taskInput) {
        console.error('taskInput not found!');
        return;
    }

    const text = taskInput.value.trim();
    console.log('Task text:', text);

    if (!text) {
        alert('Please enter a task!');
        return;
    }

    console.log('Creating task...');
    const newTask = await createTask(text);

    if (newTask) {
        console.log('Task created:', newTask);
        displayTask(newTask);
        taskInput.value = '';

        // Update analytics
        const tasks = await fetchTasks();
        updateAnalytics(tasks);

        alert('Task added successfully!');
    } else {
        console.log('Failed to create task');
    }
}

function displayTask(task) {
    console.log('Displaying task:', task);

    const tasksList = document.getElementById('tasksList');
    if (!tasksList) {
        console.error('tasksList not found in displayTask!');
        return;
    }

    const li = document.createElement('li');
    li.className = 'task-item';
    if (task.completed) {
        li.classList.add('completed');
    }
    li.setAttribute('data-task-id', task.id);

    // Task text
    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    if (task.completed) {
        taskText.classList.add('completed');
    }
    taskText.textContent = task.text;

    // Actions container
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    // Complete button
    const completeBtn = document.createElement('button');
    completeBtn.className = 'btn-complete';
    if (task.completed) {
        completeBtn.classList.add('completed');
        completeBtn.textContent = '↩️ Undo';
    } else {
        completeBtn.textContent = '✓ Complete';
    }
    completeBtn.onclick = () => handleToggleComplete(task.id);

    // Date
    const date = document.createElement('span');
    date.className = 'task-date';
    date.textContent = formatDate(task.createdAt);

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.onclick = () => handleDeleteTask(task.id);

    // Assemble
    actions.appendChild(completeBtn);
    actions.appendChild(date);
    actions.appendChild(deleteBtn);
    li.appendChild(taskText);
    li.appendChild(actions);

    tasksList.appendChild(li);

    console.log('Task displayed');
}

async function handleToggleComplete(taskId) {
    console.log('Toggle complete:', taskId);

    const updatedTask = await toggleTaskComplete(taskId);
    if (updatedTask) {
        await loadTasks(); // Reload to show updates
        alert('Task updated!');
    }
}

async function handleDeleteTask(taskId) {
    console.log('Delete task:', taskId);

    if (!confirm('Delete this task?')) return;

    const success = await deleteTask(taskId);
    if (success) {
        await loadTasks(); // Reload to show updates
        alert('Task deleted!');
    }
}

// ============================================
// ANALYTICS FUNCTIONS
// ============================================

function updateAnalytics(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    console.log('Updating analytics:', { total, completed, pending });

    // Update analytics cards
    const totalCounter = document.getElementById('totalCounter');
    const completedCounter = document.getElementById('completedCounter');
    const pendingCounter = document.getElementById('pendingCounter');

    if (totalCounter) totalCounter.textContent = total;
    if (completedCounter) completedCounter.textContent = completed;
    if (pendingCounter) pendingCounter.textContent = pending;

    // Update old "Your Tasks (X)" counter too
    const taskCount = document.getElementById('taskCount');
    if (taskCount) taskCount.textContent = '(' + total + ')';

    // Update progress bar
    const progressFill = document.getElementById('progressFill');
    const progressPercentage = document.getElementById('progressPercentage');

    if (total > 0) {
        const percentage = Math.round((completed / total) * 100);
        if (progressFill) progressFill.style.width = percentage + '%';
        if (progressPercentage) progressPercentage.textContent = percentage + '% completed';
    } else {
        if (progressFill) progressFill.style.width = '0%';
        if (progressPercentage) progressPercentage.textContent = '0% completed';
    }

    // Celebration message
    const celebrationMessage = document.getElementById('celebrationMessage');
    if (celebrationMessage) {
        if (total > 0 && completed === total) {
            celebrationMessage.classList.remove('hidden');
        } else {
            celebrationMessage.classList.add('hidden');
        }
    }

    // Update chart
    updateChart(completed, pending);

    console.log('Analytics updated');
}

function updateChart(completed, pending) {
    console.log('=== updateChart START ===');
    console.log('Data:', { completed, pending });

    const canvas = document.getElementById('tasksChart');
    if (!canvas) {
        console.error('❌ Canvas not found');
        return;
    }

    console.log('✅ Canvas found:', canvas);

    // Make sure canvas is visible
    canvas.style.display = 'block';
    canvas.style.height = '180px';
    canvas.style.width = '100%';
    canvas.style.maxWidth = '100%';

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('❌ Could not get canvas context');
        return;
    }

    console.log('✅ Canvas context obtained');

    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
        console.error('❌ Chart.js not loaded!');
        showFallbackChart(completed, pending);
        return;
    }

    console.log('✅ Chart.js is loaded, version:', Chart.version);

    try {
        // Destroy existing chart if it exists - with safety checks
        if (window.tasksChart) {
            console.log('Existing chart found, destroying...');
            if (typeof window.tasksChart.destroy === 'function') {
                window.tasksChart.destroy();
            }
            window.tasksChart = null;
        }

        // Clear the canvas completely
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Create new chart
        console.log('Creating new chart...');

        const chartConfig = {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Pending'],
                datasets: [{
                    data: [completed, pending],
                    backgroundColor: ['#4CAF50', '#ff9800'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 10,
                            font: { size: 12 }
                        }
                    }
                }
            }
        };

        window.tasksChart = new Chart(ctx, chartConfig);

        console.log('✅ Chart created successfully');
        console.log('=== updateChart END ===');

    } catch (error) {
        console.error('❌ Error creating chart:', error);
        console.error('Falling back to CSS chart');
        showFallbackChart(completed, pending);
    }
}

// Fallback CSS-based chart when Chart.js is not available
function showFallbackChart(completed, pending) {
    const chartSection = document.getElementById('chartSection');
    if (!chartSection) return;

    const total = completed + pending;
    const completedPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const pendingPercent = total > 0 ? Math.round((pending / total) * 100) : 0;

    console.log('Showing fallback chart:', { completed, pending, completedPercent, pendingPercent });

    chartSection.innerHTML = `
        <h3 class="chart-title">📊 Task Distribution (Chart.js Unavailable)</h3>
        <div style="padding: 20px;">
            <div style="margin-bottom: 15px;">
                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                    <div style="width: 20px; height: 20px; background: #4CAF50; border-radius: 3px; margin-right: 10px;"></div>
                    <div style="flex: 1;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span style="font-weight: 600;">✅ Completed</span>
                            <span style="color: #4CAF50; font-weight: 700;">${completed} (${completedPercent}%)</span>
                        </div>
                        <div style="background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden;">
                            <div style="background: #4CAF50; height: 100%; width: ${completedPercent}%; transition: width 0.5s ease;"></div>
                        </div>
                    </div>
                </div>

                <div style="display: flex; align-items: center;">
                    <div style="width: 20px; height: 20px; background: #ff9800; border-radius: 3px; margin-right: 10px;"></div>
                    <div style="flex: 1;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span style="font-weight: 600;">⏳ Pending</span>
                            <span style="color: #ff9800; font-weight: 700;">${pending} (${pendingPercent}%)</span>
                        </div>
                        <div style="background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden;">
                            <div style="background: #ff9800; height: 100%; width: ${pendingPercent}%; transition: width 0.5s ease;"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div style="text-align: center; margin-top: 15px; padding: 10px; background: #fff3cd; border-radius: 8px; font-size: 0.85rem; color: #856404;">
                ℹ️ Chart.js library not available. Using simplified chart view.
                <br>
                <button onclick="location.reload()" style="margin-top: 8px; padding: 6px 12px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer;">
                    🔄 Reload Page to Try Chart.js
                </button>
            </div>
        </div>
    `;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return diffDays + ' days ago';
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });
}
