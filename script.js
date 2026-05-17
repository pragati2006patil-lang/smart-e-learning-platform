// ==========================================================================
//   State Management & Initialization
// ==========================================================================
let isLoggedIn = false;
let currentTheme = localStorage.getItem('theme') || 'light';
let pomodoroInterval;
let timeLeft = 25 * 60;
let isTimerRunning = false;

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initRouter();
    initModals();
    initAuth();
    initDashboardTabs();
    initCoursePlayerTabs();
    initPomodoro();
    initChatbot();
    initPlanner();
    
    // Check if we need to show mood modal on first load (mocking a daily check-in)
    if (!localStorage.getItem('moodCheckedInToday')) {
        setTimeout(() => {
            document.getElementById('modal-mood').classList.add('active');
        }, 3000);
    }
});

// ==========================================================================
//   Theme Management
// ==========================================================================
function initTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    const themeBtn = document.getElementById('theme-toggle');
    updateThemeIcon(themeBtn);

    themeBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        localStorage.setItem('theme', currentTheme);
        updateThemeIcon(themeBtn);
        // Re-render chart if it exists to update colors
        if(learningChartInstance) {
            learningChartInstance.destroy();
            initChart();
        }
    });
}

function updateThemeIcon(btn) {
    btn.innerHTML = currentTheme === 'light' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
}

// ==========================================================================
//   Navigation Router
// ==========================================================================
function initRouter() {
    const navLinks = document.querySelectorAll('.nav-link');
    const views = document.querySelectorAll('.view');
    const logo = document.querySelector('.logo');

    function switchView(targetId) {
        // Hide all views
        views.forEach(view => view.classList.remove('active'));
        // Remove active class from links
        navLinks.forEach(link => link.classList.remove('active'));
        
        // Show target view
        document.getElementById(`view-${targetId}`).classList.add('active');
        
        // Add active class to corresponding link
        const activeLink = document.querySelector(`.nav-link[data-target="${targetId}"]`);
        if(activeLink) activeLink.classList.add('active');

        // Initialize view specific components
        if(targetId === 'dashboard') {
            initChart(); // Init chart when dashboard is shown
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            if (link.classList.contains('auth-req') && !isLoggedIn) {
                document.getElementById('modal-login').classList.add('active');
                return;
            }
            switchView(target);
        });
    });

    logo.addEventListener('click', () => switchView('home'));
    
    // Hero buttons
    document.getElementById('hero-get-started').addEventListener('click', () => {
        if(!isLoggedIn) {
            document.getElementById('modal-login').classList.add('active');
        } else {
            switchView('dashboard');
        }
    });

    // Make switchView globally available for inline onclick attributes
    window.switchView = switchView;
}

window.openCoursePlayer = function() {
    window.switchView('player');
};
window.goBack = function() {
    window.switchView(isLoggedIn ? 'dashboard' : 'courses');
};

// ==========================================================================
//   Authentication (Mock)
// ==========================================================================
function initAuth() {
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const authForm = document.getElementById('auth-form');
    const authTabs = document.querySelectorAll('.auth-tab');
    const nameField = document.getElementById('name-field');
    const authSubmitBtn = document.getElementById('auth-submit-btn');

    let currentAuthMode = 'login';

    // Toggle Login/Signup tabs
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentAuthMode = tab.getAttribute('data-auth');
            
            if (currentAuthMode === 'signup') {
                nameField.style.display = 'block';
                authSubmitBtn.textContent = 'Sign Up';
            } else {
                nameField.style.display = 'none';
                authSubmitBtn.textContent = 'Login';
            }
        });
    });

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Mock success
        isLoggedIn = true;
        document.getElementById('modal-login').classList.remove('active');
        updateUIForAuth();
        window.switchView('dashboard');
    });

    logoutBtn.addEventListener('click', () => {
        isLoggedIn = false;
        updateUIForAuth();
        window.switchView('home');
    });

    // Initial check (mock auto-login if previously saved, omitted for simplicity)
}

function updateUIForAuth() {
    const authReqElements = document.querySelectorAll('.auth-req');
    const loginBtn = document.getElementById('login-btn');
    const userProfile = document.querySelector('.user-profile');

    if (isLoggedIn) {
        authReqElements.forEach(el => el.style.display = '');
        loginBtn.style.display = 'none';
        userProfile.style.display = 'flex';
    } else {
        authReqElements.forEach(el => el.style.display = 'none');
        loginBtn.style.display = 'block';
        userProfile.style.display = 'none';
    }
}

// ==========================================================================
//   Modals
// ==========================================================================
function initModals() {
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.getElementById('modal-login');
    const closeBtns = document.querySelectorAll('.close-modal');
    
    loginBtn.addEventListener('click', () => loginModal.classList.add('active'));
    
    closeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal-overlay').classList.remove('active');
        });
    });

    // Close on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });

    // Mood Modal specific
    const moodBtns = document.querySelectorAll('.mood-btn');
    const skipMoodBtn = document.getElementById('skip-mood');
    const moodModal = document.getElementById('modal-mood');

    moodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mood = btn.getAttribute('data-mood');
            console.log('Mood logged:', mood);
            localStorage.setItem('moodCheckedInToday', 'true');
            moodModal.classList.remove('active');
            // Here we could adjust recommendations based on mood
        });
    });

    skipMoodBtn.addEventListener('click', () => {
        moodModal.classList.remove('active');
    });
}

// ==========================================================================
//   Dashboard & Course Tabs
// ==========================================================================
function initDashboardTabs() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const dashboardTabs = document.querySelectorAll('.dashboard-tab');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = link.getAttribute('data-tab');
            
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            dashboardTabs.forEach(tab => tab.classList.remove('active'));
            document.getElementById(`tab-${targetTab}`).classList.add('active');
            
            if(targetTab === 'analytics') {
                initChart();
            }
        });
    });
}

function initCoursePlayerTabs() {
    const tabBtns = document.querySelectorAll('.course-content-tabs .tab-btn');
    const tabPanes = document.querySelectorAll('.ptab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-ptab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(`ptab-${targetTab}`).classList.add('active');
        });
    });

    // Notes saving logic
    const notesArea = document.getElementById('quick-notes');
    const saveBtn = document.getElementById('save-notes-btn');
    
    // Load existing
    notesArea.value = localStorage.getItem('courseNotes') || '';
    
    saveBtn.addEventListener('click', () => {
        localStorage.setItem('courseNotes', notesArea.value);
        const originalText = saveBtn.textContent;
        saveBtn.textContent = 'Saved!';
        saveBtn.classList.remove('btn-primary');
        saveBtn.classList.add('btn-outline');
        setTimeout(() => {
            saveBtn.textContent = originalText;
            saveBtn.classList.add('btn-primary');
            saveBtn.classList.remove('btn-outline');
        }, 2000);
    });
}

// ==========================================================================
//   Pomodoro Timer
// ==========================================================================
function initPomodoro() {
    const fabPomodoro = document.getElementById('fab-pomodoro');
    const pomodoroWindow = document.getElementById('pomodoro-modal');
    const closeBtn = document.getElementById('close-pomodoro');
    const timerDisplay = document.getElementById('timer-display');
    const startBtn = document.getElementById('timer-start');
    const resetBtn = document.getElementById('timer-reset');
    const modeBtns = document.querySelectorAll('.mode-btn');

    let currentDuration = 25 * 60; // 25 minutes default

    fabPomodoro.addEventListener('click', () => {
        pomodoroWindow.classList.toggle('active');
    });

    closeBtn.addEventListener('click', () => {
        pomodoroWindow.classList.remove('active');
    });

    function updateDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    startBtn.addEventListener('click', () => {
        if (isTimerRunning) {
            clearInterval(pomodoroInterval);
            startBtn.textContent = 'Start';
            isTimerRunning = false;
        } else {
            pomodoroInterval = setInterval(() => {
                if (timeLeft > 0) {
                    timeLeft--;
                    updateDisplay();
                } else {
                    clearInterval(pomodoroInterval);
                    alert('Time is up! Take a break.');
                    isTimerRunning = false;
                    startBtn.textContent = 'Start';
                }
            }, 1000);
            startBtn.textContent = 'Pause';
            isTimerRunning = true;
        }
    });

    resetBtn.addEventListener('click', () => {
        clearInterval(pomodoroInterval);
        isTimerRunning = false;
        startBtn.textContent = 'Start';
        timeLeft = currentDuration;
        updateDisplay();
    });

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentDuration = parseInt(btn.getAttribute('data-time')) * 60;
            timeLeft = currentDuration;
            updateDisplay();
            
            if (isTimerRunning) {
                clearInterval(pomodoroInterval);
                isTimerRunning = false;
                startBtn.textContent = 'Start';
            }
        });
    });
}

// ==========================================================================
//   AI Chatbot (Mock)
// ==========================================================================
function initChatbot() {
    const fabAi = document.getElementById('fab-ai');
    const chatWindow = document.getElementById('ai-chatbot');
    const closeBtn = document.getElementById('close-chat');
    const inputField = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-chat');
    const messagesContainer = document.getElementById('chat-messages');

    fabAi.addEventListener('click', () => {
        chatWindow.classList.toggle('active');
        if(chatWindow.classList.contains('active')) inputField.focus();
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.remove('active');
    });

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('chat-message', sender);
        msgDiv.textContent = text;
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function handleSend() {
        const text = inputField.value.trim();
        if (!text) return;
        
        // Add user message
        addMessage(text, 'user');
        inputField.value = '';

        // Mock bot response
        setTimeout(() => {
            const responses = [
                "That's a great question! React Hooks allow you to use state and other React features without writing a class.",
                "I recommend reviewing Module 3 for a deeper understanding of that concept.",
                "Here's a quick summary: The Pomodoro technique helps improve focus by breaking work into 25-minute intervals.",
                "You're doing great! Keep up the 7-day streak."
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            addMessage(randomResponse, 'bot');
        }, 1000);
    }

    sendBtn.addEventListener('click', handleSend);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
}

// ==========================================================================
//   Planner (Task List)
// ==========================================================================
function initPlanner() {
    const addBtn = document.getElementById('add-task-btn');
    const plannerList = document.getElementById('planner-tasks');

    addBtn.addEventListener('click', () => {
        const taskText = prompt("Enter a new study goal:");
        if (taskText && taskText.trim() !== "") {
            const taskId = 'task_' + Date.now();
            const taskHtml = `
                <div class="task-item">
                    <input type="checkbox" id="${taskId}">
                    <label for="${taskId}">${taskText}</label>
                </div>
            `;
            plannerList.insertAdjacentHTML('beforeend', taskHtml);
        }
    });
}

// ==========================================================================
//   Chart.js Initialization
// ==========================================================================
let learningChartInstance = null;

function initChart() {
    const ctx = document.getElementById('learningChart');
    if (!ctx) return;
    
    // Only initialize if it's visible in the DOM (tab is active)
    if (ctx.offsetParent === null) return;
    
    if (learningChartInstance) {
        learningChartInstance.destroy();
    }

    // Colors based on theme
    const isDark = currentTheme === 'dark';
    const textColor = isDark ? '#ffffff' : '#2b3674';
    const gridColor = isDark ? '#2b3674' : '#e2e8f0';

    learningChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Hours Spent Learning',
                data: [2, 3.5, 1.5, 4, 2.5, 5, 3],
                backgroundColor: '#4318ff',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: textColor }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor }
                }
            }
        }
    });
}
