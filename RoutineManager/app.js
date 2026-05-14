// State Management
let tasks = JSON.parse(localStorage.getItem('routine_tasks')) || {
    study: [],
    gym: [],
    work: []
};

// DOM Elements
const lists = {
    study: document.getElementById('list-study'),
    gym: document.getElementById('list-gym'),
    work: document.getElementById('list-work')
};

const modal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-text');
const taskIdInput = document.getElementById('task-id');
const taskCategoryInput = document.getElementById('task-category');
const modalTitle = document.getElementById('modal-title');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressPercentage = document.getElementById('progress-percentage');
const currentDateEl = document.getElementById('current-date');

// Colors for themes
const themeColors = {
    study: '#3b82f6', // Blue
    gym: '#f97316',   // Orange
    work: '#a855f7'   // Purple
};

// Initialization
function init() {
    setDate();
    renderAllTasks();
    updateProgress();
}

function setDate() {
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    let dateStr = new Date().toLocaleDateString('pt-BR', options);
    // Capitalize first letter
    dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    currentDateEl.textContent = dateStr;
}

// Render logic
function renderTasks(category) {
    const list = lists[category];
    list.innerHTML = '';
    
    if (tasks[category].length === 0) {
        list.innerHTML = `<li style="text-align:center; color: var(--text-secondary); padding: 2rem 0; font-size: 0.9rem;">Nenhuma tarefa. Comece a construir sua disciplina!</li>`;
        return;
    }

    // Sort: pending first, completed last
    const sortedTasks = [...tasks[category]].sort((a, b) => {
        if (a.completed === b.completed) return 0;
        return a.completed ? 1 : -1;
    });

    sortedTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;
        
        li.innerHTML = `
            <div class="task-checkbox" onclick="toggleTask('${category}', '${task.id}', event)">
                <i class="fa-solid fa-check"></i>
            </div>
            <div class="task-content" onclick="toggleTask('${category}', '${task.id}', event)">
                ${task.text}
            </div>
            <div class="task-actions">
                <button class="action-btn edit" onclick="editTask('${category}', '${task.id}', event)" aria-label="Editar">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="action-btn delete" onclick="deleteTask('${category}', '${task.id}', event)" aria-label="Excluir">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        list.appendChild(li);
    });
}

function renderAllTasks() {
    renderTasks('study');
    renderTasks('gym');
    renderTasks('work');
}

// CRUD Operations
function saveTasks() {
    localStorage.setItem('routine_tasks', JSON.stringify(tasks));
    updateProgress();
}

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    const category = taskCategoryInput.value;
    const id = taskIdInput.value;

    if (!text) return;

    if (id) {
        // Edit
        const task = tasks[category].find(t => t.id === id);
        if (task) task.text = text;
    } else {
        // Create
        tasks[category].push({
            id: Date.now().toString(),
            text,
            completed: false
        });
    }

    saveTasks();
    renderTasks(category);
    closeModal();
});

function toggleTask(category, id, event) {
    // Prevent triggering if clicked on action buttons
    if(event && event.target.closest('.task-actions')) return;

    const task = tasks[category].find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        
        if (task.completed) {
            triggerCompletionEffect(event, category);
        }
        
        // Slight delay before re-rendering so animation plays smoothly
        setTimeout(() => {
            renderTasks(category);
        }, task.completed ? 300 : 0);
    }
}

function deleteTask(category, id, event) {
    event.stopPropagation();
    if (confirm('Tem certeza que deseja excluir esta tarefa? A consistência importa.')) {
        tasks[category] = tasks[category].filter(t => t.id !== id);
        saveTasks();
        renderTasks(category);
    }
}

function editTask(category, id, event) {
    event.stopPropagation();
    const task = tasks[category].find(t => t.id === id);
    if (task) {
        openModal(category, task);
    }
}

// Modal Logic
function openModal(category, task = null) {
    taskCategoryInput.value = category;
    
    if (task) {
        modalTitle.textContent = 'Editar Disciplina';
        taskInput.value = task.text;
        taskIdInput.value = task.id;
    } else {
        modalTitle.textContent = 'Nova Disciplina';
        taskInput.value = '';
        taskIdInput.value = '';
    }
    
    modal.classList.add('active');
    setTimeout(() => taskInput.focus(), 100);
}

function closeModal() {
    modal.classList.remove('active');
}

modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
});

// Progress Calculation
function updateProgress() {
    let totalTasks = 0;
    let completedTasks = 0;

    Object.values(tasks).forEach(categoryTasks => {
        totalTasks += categoryTasks.length;
        completedTasks += categoryTasks.filter(t => t.completed).length;
    });

    const percentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    
    progressBarFill.style.width = `${percentage}%`;
    progressPercentage.textContent = `${percentage}%`;

    // Dynamic glow based on progress
    if (percentage === 100 && totalTasks > 0) {
        progressBarFill.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.8)';
        progressBarFill.style.background = 'var(--success)';
        
        // Full completion celebration!
        setTimeout(() => {
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.1 },
                colors: ['#10b981', '#3b82f6', '#a855f7', '#f97316']
            });
        }, 500);
    } else {
        progressBarFill.style.boxShadow = '0 0 10px rgba(255,255,255,0.2)';
        progressBarFill.style.background = 'linear-gradient(90deg, var(--theme-study), var(--theme-work))';
    }
}

// Interactivity & Micro-animations
function triggerCompletionEffect(event, category) {
    if(!event) return;
    const item = event.currentTarget.closest('.task-item');
    if(item) {
        // Physical pop effect
        item.style.transform = 'scale(1.02)';
        setTimeout(() => {
            item.style.transform = '';
        }, 200);

        // Confetti burst from mouse position
        const rect = item.getBoundingClientRect();
        const x = (event.clientX || rect.left + rect.width / 2) / window.innerWidth;
        const y = (event.clientY || rect.top + rect.height / 2) / window.innerHeight;

        const color = themeColors[category] || '#10b981';

        confetti({
            particleCount: 40,
            spread: 60,
            origin: { x, y },
            colors: [color, '#ffffff', '#10b981'],
            disableForReducedMotion: true,
            zIndex: 1000
        });
    }
}

// Run init
init();
