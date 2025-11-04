// DOM Elements
const dateDisplay = document.getElementById('date-display');
const taskInput = document.getElementById('task-input');
const taskDate = document.getElementById('task-date');
const taskCategory = document.getElementById('task-category');
const startTime = document.getElementById('start-time');
const endTime = document.getElementById('end-time');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const weeklyList = document.getElementById('weekly-list');
const monthlyList = document.getElementById('monthly-list');
const yearlyList = document.getElementById('yearly-list');
const completedList = document.getElementById('completed-list');
const viewBtns = document.querySelectorAll('.view-btn');
const viewSections = document.querySelectorAll('.view-section');
const notificationModal = document.getElementById('notification-modal');
const dueCount = document.getElementById('due-count');
const notificationTasks = document.getElementById('notification-tasks');
const dismissBtn = document.getElementById('dismiss-btn');
const viewTasksBtn = document.getElementById('view-tasks-btn');

// Current view state
let currentView = 'day';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    displayCurrentDate();
    setDefaultDateTime();
    loadTasks();
    setupViewListeners();
    checkDueTasks();
    
    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    dismissBtn.addEventListener('click', () => {
        notificationModal.classList.remove('active');
    });
    
    viewTasksBtn.addEventListener('click', () => {
        notificationModal.classList.remove('active');
        // Optionally scroll to tasks section
        document.querySelector('.tasks-section').scrollIntoView({ behavior: 'smooth' });
    });
});

// Set default date and time
function setDefaultDateTime() {
    const now = new Date();
    const dateString = now.toISOString().split('T')[0];
    const timeString = now.toTimeString().slice(0, 5);
    
    taskDate.value = dateString;
    startTime.value = timeString;
    
    // Set end time to 1 hour from now
    const endTimeDate = new Date(now.getTime() + 60 * 60 * 1000);
    const endTimeString = endTimeDate.toTimeString().slice(0, 5);
    endTime.value = endTimeString;
}

// Display current date
function displayCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = now.toLocaleDateString('en-US', options);
}

// Setup view button listeners
function setupViewListeners() {
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update current view
            currentView = btn.dataset.view;
            
            // Show the selected view section and hide others
            viewSections.forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(`${currentView}-section`).classList.add('active');
            
            // Filter tasks based on view
            filterTasksByView();
        });
    });
}

// Filter tasks by current view
function filterTasksByView() {
    const tasks = getTasksFromStorage();
    
    // Clear all lists first
    taskList.innerHTML = '';
    weeklyList.innerHTML = '';
    monthlyList.innerHTML = '';
    yearlyList.innerHTML = '';
    completedList.innerHTML = '';
    
    // Separate completed and active tasks
    const activeTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);
    
    // Add tasks to their respective sections based on category
    activeTasks.forEach(task => {
        switch(task.category) {
            case 'day':
                addTaskToDOM(task, taskList);
                break;
            case 'week':
                addTaskToDOM(task, weeklyList);
                break;
            case 'month':
                addTaskToDOM(task, monthlyList);
                break;
            case 'year':
                addTaskToDOM(task, yearlyList);
                break;
        }
    });
    
    // Add completed tasks
    if (completedTasks.length > 0) {
        completedTasks.forEach(task => addTaskToDOM(task, completedList, true));
    } else {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `<p>No completed tasks yet.</p>`;
        completedList.appendChild(emptyState);
    }
    
    // Add empty states if needed
    if (taskList.children.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `<p>No active tasks for today.</p>`;
        taskList.appendChild(emptyState);
    }
    
    if (weeklyList.children.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `<p>No tasks scheduled for this week.</p>`;
        weeklyList.appendChild(emptyState);
    }
    
    if (monthlyList.children.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `<p>No tasks scheduled for this month.</p>`;
        monthlyList.appendChild(emptyState);
    }
    
    if (yearlyList.children.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `<p>No tasks scheduled for this year.</p>`;
        yearlyList.appendChild(emptyState);
    }
}

// Add a new task
function addTask() {
    const taskText = taskInput.value.trim();
    const taskDateValue = taskDate.value;
    const taskCategoryValue = taskCategory.value;
    const startTimeValue = startTime.value;
    const endTimeValue = endTime.value;
    
    if (taskText === '') {
        alert('Please enter a task');
        return;
    }
    
    if (!taskDateValue) {
        alert('Please select a date for the task');
        return;
    }
    
    const task = {
        id: Date.now(),
        text: taskText,
        date: taskDateValue,
        category: taskCategoryValue,
        startTime: startTimeValue,
        endTime: endTimeValue,
        completed: false
    };
    
    // Add to storage
    saveTask(task);
    
    // Clear inputs
    taskInput.value = '';
    setDefaultDateTime();
    taskInput.focus();
    
    // Refresh the view
    filterTasksByView();
}

// Add task to DOM
function addTaskToDOM(task, container, isCompleted = false) {
    const taskItem = document.createElement('li');
    taskItem.className = `task-item ${isCompleted ? 'completed' : ''}`;
    taskItem.setAttribute('data-id', task.id);
    
    // Format date and time for display
    let datetimeDisplay = '';
    if (task.date) {
        const taskDate = new Date(task.date);
        datetimeDisplay = taskDate.toLocaleDateString();
        
        if (task.startTime && task.endTime) {
            datetimeDisplay += ` | ${task.startTime} - ${task.endTime}`;
        } else if (task.startTime) {
            datetimeDisplay += ` | ${task.startTime}`;
        }
    }
    
    // Category display text
    let categoryText = '';
    switch(task.category) {
        case 'day':
            categoryText = 'Daily Task';
            break;
        case 'week':
            categoryText = 'Weekly Task';
            break;
        case 'month':
            categoryText = 'Monthly Task';
            break;
        case 'year':
            categoryText = 'Yearly Task';
            break;
    }
    
    taskItem.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
            <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
            ${task.date ? `<div class="task-datetime">${datetimeDisplay}</div>` : ''}
            <div class="task-category">${categoryText}</div>
        </div>
        <div class="task-actions">
            <button class="edit-btn">✏️</button>
            <button class="delete-btn">🗑️</button>
        </div>
    `;
    
    // Add event listeners
    const checkbox = taskItem.querySelector('.task-checkbox');
    const taskText = taskItem.querySelector('.task-text');
    const editBtn = taskItem.querySelector('.edit-btn');
    const deleteBtn = taskItem.querySelector('.delete-btn');
    
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id, checkbox, taskItem));
    editBtn.addEventListener('click', () => editTask(task.id, taskText));
    deleteBtn.addEventListener('click', () => deleteTask(task.id, taskItem));
    
    container.appendChild(taskItem);
}

// Toggle task completion
function toggleTaskCompletion(id, checkbox, taskItem) {
    const tasks = getTasksFromStorage();
    const task = tasks.find(task => task.id === id);
    
    if (task) {
        task.completed = checkbox.checked;
        taskItem.classList.toggle('completed', task.completed);
        
        // Move task to completed list if completed
        if (task.completed) {
            taskItem.remove();
            addTaskToDOM(task, completedList, true);
        }
        
        localStorage.setItem('tasks', JSON.stringify(tasks));
        
        // Refresh the view
        filterTasksByView();
    }
}

// Edit task
function editTask(id, taskTextElement) {
    const tasks = getTasksFromStorage();
    const task = tasks.find(task => task.id === id);
    
    if (task) {
        const newText = prompt('Edit your task:', task.text);
        
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            taskTextElement.textContent = newText.trim();
            localStorage.setItem('tasks', JSON.stringify(tasks));
            
            // Refresh the view
            filterTasksByView();
        }
    }
}

// Delete task
function deleteTask(id, taskItem) {
    if (confirm('Are you sure you want to delete this task?')) {
        const tasks = getTasksFromStorage();
        const updatedTasks = tasks.filter(task => task.id !== id);
        localStorage.setItem('tasks', JSON.stringify(updatedTasks));
        taskItem.remove();
        
        // Update UI if no tasks left
        if (updatedTasks.length === 0) {
            filterTasksByView();
        }
    }
}

// Save task to localStorage
function saveTask(task) {
    const tasks = getTasksFromStorage();
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Get tasks from localStorage
function getTasksFromStorage() {
    return JSON.parse(localStorage.getItem('tasks')) || [];
}

// Load tasks from localStorage
function loadTasks() {
    const tasks = getTasksFromStorage();
    
    if (tasks.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `<p>No tasks yet. Add one above to get started!</p>`;
        taskList.appendChild(emptyState);
        return;
    }
    
    filterTasksByView();
}

// Check for due tasks and show notification
function checkDueTasks() {
    const tasks = getTasksFromStorage();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Find tasks due today that are not completed
    const dueTasks = tasks.filter(task => {
        if (task.completed || !task.date) return false;
        const taskDate = new Date(task.date);
        return taskDate >= today && taskDate < tomorrow;
    });
    
    if (dueTasks.length > 0) {
        showNotification(dueTasks);
    }
}

// Show notification modal with due tasks
function showNotification(tasks) {
    dueCount.textContent = tasks.length;
    notificationTasks.innerHTML = '';
    
    tasks.forEach(task => {
        const taskElement = document.createElement('div');
        taskElement.className = 'notification-task';
        
        let datetimeDisplay = '';
        if (task.date) {
            const taskDate = new Date(task.date);
            datetimeDisplay = taskDate.toLocaleDateString();
            
            if (task.startTime && task.endTime) {
                datetimeDisplay += ` | ${task.startTime} - ${task.endTime}`;
            } else if (task.startTime) {
                datetimeDisplay += ` | ${task.startTime}`;
            }
        }
        
        taskElement.innerHTML = `
            <strong>${task.text}</strong>
            <div>${datetimeDisplay}</div>
        `;
        notificationTasks.appendChild(taskElement);
    });
    
    notificationModal.classList.add('active');
}