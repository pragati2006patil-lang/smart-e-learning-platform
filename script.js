// ==========================================================================
//   1. DBMS SIMULATION ENGINE (LocalStorage)
// ==========================================================================
class DBEngine {
    constructor() {
        this.tables = ['STUDENTS', 'TEACHERS', 'COURSES', 'ENROLLMENTS', 'QUIZ_RESULTS', 'ASSIGNMENTS'];
        this.initializeDB();
    }

    initializeDB() {
        if (!localStorage.getItem('db_initialized')) {
            this.seedData();
            localStorage.setItem('db_initialized', 'true');
        }
    }

    seedData() {
        // 1. STUDENTS
        const students = [
            { student_id: 'S001', full_name: 'Alex Johnson', email: 'alex@college.edu', phone: '555-0101', department: 'Computer Science', year: 3, password: 'password123' },
            { student_id: 'S002', full_name: 'Maria Garcia', email: 'maria@college.edu', phone: '555-0102', department: 'Data Science', year: 2, password: 'password123' },
            { student_id: 'S003', full_name: 'David Smith', email: 'david@college.edu', phone: '555-0103', department: 'Information Technology', year: 4, password: 'password123' }
        ];
        
        // 2. TEACHERS
        const teachers = [
            { teacher_id: 'T001', teacher_name: 'Dr. Sarah Connor', specialization: 'Computer Science', email: 'sarah@faculty.edu', password: 'password123' },
            { teacher_id: 'T002', teacher_name: 'Prof. Alan Turing', specialization: 'Artificial Intelligence', email: 'alan@faculty.edu', password: 'password123' },
            { teacher_id: 'T003', teacher_name: 'Dr. Ada Lovelace', specialization: 'Software Engineering', email: 'ada@faculty.edu', password: 'password123' }
        ];

        // 3. COURSES
        const courses = [
            { course_id: 'C101', course_name: 'Database Management Systems', category: 'Computer Science', duration: 40, teacher_id: 'T001', thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400&q=80' },
            { course_id: 'C102', course_name: 'Web Development Bootcamp', category: 'Software Engineering', duration: 55, teacher_id: 'T003', thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&q=80' },
            { course_id: 'C103', course_name: 'Artificial Intelligence', category: 'Data Science', duration: 60, teacher_id: 'T002', thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&q=80' },
            { course_id: 'C104', course_name: 'Machine Learning A-Z', category: 'Data Science', duration: 45, teacher_id: 'T002', thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80' },
            { course_id: 'C105', course_name: 'Cybersecurity Fundamentals', category: 'Information Technology', duration: 30, teacher_id: 'T001', thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&q=80' },
            { course_id: 'C106', course_name: 'UI/UX Design Masterclass', category: 'Design', duration: 25, teacher_id: 'T003', thumbnail: 'https://images.unsplash.com/photo-1561112078-7d25e05c14eb?w=400&q=80' },
            { course_id: 'C107', course_name: 'Cloud Computing (AWS/Azure)', category: 'Information Technology', duration: 50, teacher_id: 'T001', thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&q=80' },
            { course_id: 'C108', course_name: 'Advanced Software Engineering', category: 'Software Engineering', duration: 35, teacher_id: 'T003', thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&q=80' },
            { course_id: 'C109', course_name: 'Data Science Bootcamp', category: 'Data Science', duration: 70, teacher_id: 'T002', thumbnail: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&q=80' }
        ];

        // 4. ENROLLMENTS
        const enrollments = [
            { enrollment_id: 'E001', student_id: 'S001', course_id: 'C101', enrollment_date: '2026-05-10', progress: 45, status: 'Active' },
            { enrollment_id: 'E002', student_id: 'S001', course_id: 'C102', enrollment_date: '2026-05-12', progress: 100, status: 'Completed' },
            { enrollment_id: 'E003', student_id: 'S002', course_id: 'C103', enrollment_date: '2026-05-15', progress: 15, status: 'Active' }
        ];

        // 5. QUIZ_RESULTS & ASSIGNMENTS (Empty initially, just for schema)
        const quiz_results = [];
        const assignments = [];

        this.setTable('STUDENTS', students);
        this.setTable('TEACHERS', teachers);
        this.setTable('COURSES', courses);
        this.setTable('ENROLLMENTS', enrollments);
        this.setTable('QUIZ_RESULTS', quiz_results);
        this.setTable('ASSIGNMENTS', assignments);
    }

    getTable(tableName) {
        try {
            return JSON.parse(localStorage.getItem(`DB_${tableName}`)) || [];
        } catch(e) { return []; }
    }

    setTable(tableName, data) {
        try {
            localStorage.setItem(`DB_${tableName}`, JSON.stringify(data));
        } catch(e) { console.error('LocalStorage error'); }
    }

    insert(tableName, record) {
        const table = this.getTable(tableName);
        table.push(record);
        this.setTable(tableName, table);
    }

    find(tableName, predicate) {
        const table = this.getTable(tableName);
        return table.filter(predicate);
    }

    update(tableName, predicate, updates) {
        const table = this.getTable(tableName);
        let updated = false;
        table.forEach(record => {
            if(predicate(record)) {
                Object.assign(record, updates);
                updated = true;
            }
        });
        if(updated) this.setTable(tableName, table);
    }

    delete(tableName, predicate) {
        let table = this.getTable(tableName);
        table = table.filter(record => !predicate(record));
        this.setTable(tableName, table);
    }

    resetDatabase() {
        this.tables.forEach(t => localStorage.removeItem(`DB_${t}`));
        localStorage.removeItem('db_initialized');
        this.initializeDB();
    }
}

const db = new DBEngine();

// ==========================================================================
//   2. GLOBAL STATE & INITIALIZATION
// ==========================================================================
let currentUser = null; // { id, role: 'STUDENT' | 'TEACHER', name }
let currentTheme = 'light';
try { currentTheme = localStorage.getItem('theme') || 'light'; } catch(e) {}
let activeCourseId = null; // For player view

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initRouter();
    checkAuthStatus();
    initAuthModal();
    initDatabaseView();
    renderCourseCatalog();
    initDashboardTabs();
    initPlayerTabs();
    initInteractiveTools();
});

// ==========================================================================
//   3. AUTHENTICATION & SESSION
// ==========================================================================
function checkAuthStatus() {
    try {
        const savedUser = localStorage.getItem('activeSession');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            updateNavUI();
            if(document.getElementById('view-home').classList.contains('active')) {
                // switchView('dashboard');
            }
        }
    } catch(e) {}
}

function updateNavUI() {
    const authReqElements = document.querySelectorAll('.auth-req');
    const loginBtn = document.getElementById('login-btn');
    
    if (currentUser) {
        authReqElements.forEach(el => el.style.display = '');
        loginBtn.style.display = 'none';
        
        document.getElementById('nav-user-name').textContent = currentUser.name;
        document.getElementById('nav-user-role').textContent = currentUser.role;
        
        // Setup Sidebar as well
        document.getElementById('sidebar-name').textContent = currentUser.name;
        document.getElementById('sidebar-role').textContent = currentUser.role;
        
        if (currentUser.role === 'STUDENT') {
            document.getElementById('nav-student').style.display = 'flex';
            document.getElementById('nav-teacher').style.display = 'none';
        } else {
            document.getElementById('nav-student').style.display = 'none';
            document.getElementById('nav-teacher').style.display = 'flex';
        }
    } else {
        authReqElements.forEach(el => el.style.display = 'none');
        loginBtn.style.display = 'block';
    }
}

function initAuthModal() {
    const loginModal = document.getElementById('modal-login');
    const authTabs = document.querySelectorAll('.auth-tab');
    const signupFields = document.getElementById('signup-fields');
    const form = document.getElementById('auth-form');
    const errorDiv = document.getElementById('auth-error');
    
    let isLogin = true;

    // Open Modals
    const loginBtn = document.getElementById('login-btn');
    if(loginBtn) loginBtn.addEventListener('click', () => loginModal.classList.add('active'));
    
    const logoutBtn = document.getElementById('logout-btn');
    if(logoutBtn) logoutBtn.addEventListener('click', () => {
        currentUser = null;
        try { localStorage.removeItem('activeSession'); } catch(e){}
        updateNavUI();
        switchView('home');
    });

    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => e.target.closest('.modal-overlay').classList.remove('active'));
    });

    // Tab Switching
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            isLogin = tab.getAttribute('data-auth') === 'login';
            signupFields.style.display = isLogin ? 'none' : 'block';
            document.getElementById('auth-submit-btn').textContent = isLogin ? 'Login' : 'Register';
            document.getElementById('auth-role').disabled = !isLogin; 
            errorDiv.style.display = 'none';
        });
    });

    // Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errorDiv.style.display = 'none';
        
        const role = document.getElementById('auth-role').value;
        const email = document.getElementById('auth-email').value;
        const pass = document.getElementById('auth-pass').value;

        if (isLogin) {
            // DB SELECT Authentication
            let userRecord;
            if (role === 'STUDENT') {
                userRecord = db.find('STUDENTS', s => (s.email === email || s.student_id === email) && s.password === pass)[0];
            } else {
                userRecord = db.find('TEACHERS', t => (t.email === email || t.teacher_id === email) && t.password === pass)[0];
            }

            if (userRecord) {
                currentUser = {
                    id: role === 'STUDENT' ? userRecord.student_id : userRecord.teacher_id,
                    name: role === 'STUDENT' ? userRecord.full_name : userRecord.teacher_name,
                    role: role
                };
                try { localStorage.setItem('activeSession', JSON.stringify(currentUser)); } catch(e){}
                loginModal.classList.remove('active');
                updateNavUI();
                switchView('dashboard');
            } else {
                errorDiv.textContent = 'Invalid credentials. Check your role, email, and password.';
                errorDiv.style.display = 'block';
            }
        } else {
            // DB INSERT Registration (Student only)
            if (role !== 'STUDENT') {
                errorDiv.textContent = 'Only students can register via this form.';
                errorDiv.style.display = 'block';
                return;
            }
            const name = document.getElementById('auth-name').value;
            const dept = document.getElementById('auth-dept').value;
            const newId = 'S' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
            
            db.insert('STUDENTS', {
                student_id: newId,
                full_name: name,
                email: email,
                phone: 'N/A',
                department: dept,
                year: 1,
                password: pass
            });
            
            alert(`Registration successful! Your Student ID is ${newId}. You can log in using email or ID.`);
            authTabs[0].click(); // Switch to login tab
        }
    });
}

// ==========================================================================
//   4. NAVIGATION & VIEWS
// ==========================================================================
function initRouter() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.switchView = (targetId) => {
        document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
        navLinks.forEach(link => link.classList.remove('active'));
        
        const targetView = document.getElementById(`view-${targetId}`);
        if(targetView) targetView.classList.add('active');
        
        const activeLink = document.querySelector(`.nav-link[data-target="${targetId}"]`);
        if(activeLink) activeLink.classList.add('active');

        // Execute View-Specific logic
        if (targetId === 'dashboard') refreshDashboard();
        if (targetId === 'database') renderLiveSqlTable();
        if (targetId === 'courses') renderCourseCatalog();
        
        window.scrollTo(0,0);
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            if (link.classList.contains('auth-req') && !currentUser) {
                document.getElementById('modal-login').classList.add('active');
                return;
            }
            switchView(target);
        });
    });

    const getStartedBtn = document.getElementById('hero-get-started');
    if (getStartedBtn) getStartedBtn.addEventListener('click', () => { currentUser ? switchView('dashboard') : document.getElementById('modal-login').classList.add('active'); });
    
    const exploreDbBtn = document.getElementById('hero-explore-db');
    if (exploreDbBtn) exploreDbBtn.addEventListener('click', () => switchView('database'));
    
    const exploreCoursesBtn = document.getElementById('hero-explore-courses');
    if (exploreCoursesBtn) exploreCoursesBtn.addEventListener('click', () => switchView('courses'));
}

// ==========================================================================
//   5. DATABASE SCHEMA VIEW
// ==========================================================================
function initDatabaseView() {
    const dbTabs = document.querySelectorAll('.schema-tabs .tab-btn');
    const dbPanes = document.querySelectorAll('.dbtab-pane');
    
    dbTabs.forEach(btn => {
        btn.addEventListener('click', () => {
            dbTabs.forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            
            const target = btn.getAttribute('data-dbtab');
            dbPanes.forEach(p => p.classList.remove('active'));
            document.getElementById(`dbtab-${target}`).classList.add('active');
            
            if(target === 'live-data') renderLiveSqlTable();
        });
    });

    const tableSelect = document.getElementById('db-table-select');
    if(tableSelect) tableSelect.addEventListener('change', renderLiveSqlTable);
}

function renderLiveSqlTable() {
    const tableSelect = document.getElementById('db-table-select');
    if(!tableSelect) return;
    
    const tableName = tableSelect.value;
    const data = db.getTable(tableName);
    const tableEl = document.getElementById('live-sql-table');
    const thead = tableEl.querySelector('thead');
    const tbody = tableEl.querySelector('tbody');
    
    thead.innerHTML = '';
    tbody.innerHTML = '';
    
    if (data.length === 0) {
        thead.innerHTML = '<tr><th>No Data</th></tr>';
        tbody.innerHTML = '<tr><td>Table is currently empty.</td></tr>';
        return;
    }

    const keys = Object.keys(data[0]);
    
    // Header
    let trHead = '<tr>';
    keys.forEach(k => trHead += `<th>${k}</th>`);
    trHead += '</tr>';
    thead.innerHTML = trHead;
    
    // Body
    data.forEach(row => {
        let tr = '<tr>';
        keys.forEach(k => {
            let val = row[k];
            if(val === undefined || val === null) val = 'NULL';
            tr += `<td>${val}</td>`;
        });
        tr += '</tr>';
        tbody.appendChild(document.createElement('tr')).outerHTML = tr;
    });
}

// ==========================================================================
//   6. COURSE CATALOG VIEW
// ==========================================================================
function renderCourseCatalog() {
    const courses = db.getTable('COURSES');
    const teachers = db.getTable('TEACHERS');
    const grid = document.getElementById('course-catalog-grid');
    const filterContainer = document.getElementById('course-categories');
    const countBadge = document.getElementById('total-courses-badge');
    
    if(!grid) return;
    grid.innerHTML = '';
    
    // Extract unique categories
    const categories = ['All', ...new Set(courses.map(c => c.category))];
    filterContainer.innerHTML = '';
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `filter-btn ${cat === 'All' ? 'active' : ''}`;
        btn.textContent = cat;
        btn.setAttribute('data-filter', cat);
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            filterCourses(cat);
        });
        filterContainer.appendChild(btn);
    });

    countBadge.textContent = courses.length;

    window.filterCourses = (cat) => {
        grid.innerHTML = '';
        let filtered = cat === 'All' ? courses : courses.filter(c => c.category === cat);
        
        // Search text filter
        const searchVal = document.getElementById('course-search').value.toLowerCase();
        if (searchVal) {
            filtered = filtered.filter(c => c.course_name.toLowerCase().includes(searchVal) || c.category.toLowerCase().includes(searchVal));
        }

        filtered.forEach(course => {
            // DB JOIN Simulation: COURSES + TEACHERS
            const teacher = teachers.find(t => t.teacher_id === course.teacher_id);
            const teacherName = teacher ? teacher.teacher_name : 'Unknown Instructor';
            
            const card = document.createElement('div');
            card.className = 'course-card';
            card.innerHTML = `
                <div class="course-card-img">
                    <img src="${course.thumbnail}" alt="${course.category}">
                </div>
                <div class="course-card-content">
                    <div class="course-meta">
                        <span class="category">${course.category}</span>
                        <span class="text-sm text-muted">ID: ${course.course_id}</span>
                    </div>
                    <h3>${course.course_name}</h3>
                    <p class="instructor"><i class="fa-solid fa-chalkboard-user"></i> ${teacherName}</p>
                    <div class="course-footer">
                        <span class="duration"><i class="fa-solid fa-clock"></i> ${course.duration} Hours</span>
                        <button class="btn btn-outline btn-sm" onclick="openCourseDetails('${course.course_id}')">View Course</button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    };

    filterCourses('All');

    document.getElementById('course-search').addEventListener('input', () => {
        const activeCat = document.querySelector('.filter-btn.active').getAttribute('data-filter');
        filterCourses(activeCat);
    });
}

// ==========================================================================
//   7. DASHBOARD & ROLE MANAGEMENT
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
            
            if(targetTab === 'analytics') initChart();
        });
    });
}

function refreshDashboard() {
    if (!currentUser) return;
    
    document.getElementById('dashboard-welcome').textContent = `Welcome back, ${currentUser.name.split(' ')[0]}! 👋`;

    if (currentUser.role === 'STUDENT') {
        // Force overview tab active
        document.querySelector('#nav-student .sidebar-link[data-tab="overview"]').click();
        renderStudentDashboard();
    } else {
        // Force teacher courses tab active
        document.querySelector('#nav-teacher .sidebar-link[data-tab="teacher-courses"]').click();
        renderTeacherDashboard();
    }
    
    // Always calculate global analytics
    renderAnalytics();
}

function renderStudentDashboard() {
    const enrollments = db.find('ENROLLMENTS', e => e.student_id === currentUser.id);
    const courses = db.getTable('COURSES');
    const teachers = db.getTable('TEACHERS');
    
    // Stats
    const active = enrollments.filter(e => e.status === 'Active').length;
    const completed = enrollments.filter(e => e.status === 'Completed').length;
    
    const statsHtml = `
        <div class="stat-card">
            <div class="stat-icon bg-blue"><i class="fa-solid fa-book-open"></i></div>
            <div class="stat-details"><h4>Active Courses</h4><p class="stat-value">${active}</p></div>
        </div>
        <div class="stat-card">
            <div class="stat-icon bg-green"><i class="fa-solid fa-check-double"></i></div>
            <div class="stat-details"><h4>Completed</h4><p class="stat-value">${completed}</p></div>
        </div>
    `;
    document.getElementById('student-stats').innerHTML = statsHtml;

    // Enrolled Courses List
    const listEl = document.getElementById('student-enrolled-courses');
    listEl.innerHTML = '';
    
    if (enrollments.length === 0) {
        listEl.innerHTML = '<p class="text-muted">You are not enrolled in any courses yet. <a href="#" onclick="switchView(\'courses\')" class="text-primary">Explore Courses</a></p>';
        return;
    }

    enrollments.forEach(enr => {
        const course = courses.find(c => c.course_id === enr.course_id);
        if(!course) return;
        const teacher = teachers.find(t => t.teacher_id === course.teacher_id);
        const tName = teacher ? teacher.teacher_name : 'Unknown';

        const item = document.createElement('div');
        item.className = 'progress-item';
        item.innerHTML = `
            <img src="${course.thumbnail}" alt="${course.course_name}" class="course-thumb">
            <div class="progress-info">
                <h4>${course.course_name}</h4>
                <p class="text-sm text-muted mb-2">Instructor: ${tName}</p>
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${enr.progress}%;"></div>
                </div>
                <div class="progress-text">
                    <span>${enr.status}</span>
                    <span>${enr.progress}% Complete</span>
                </div>
            </div>
            <div>
                <button class="btn btn-primary" onclick="openCourseDetails('${course.course_id}')">Continue</button>
                <button class="btn btn-text text-danger mt-1 text-sm w-100" onclick="dropCourse('${enr.enrollment_id}')">Drop</button>
            </div>
        `;
        listEl.appendChild(item);
    });
}

function renderTeacherDashboard() {
    const courses = db.find('COURSES', c => c.teacher_id === currentUser.id);
    const allEnrollments = db.getTable('ENROLLMENTS');
    const students = db.getTable('STUDENTS');
    
    // Tab 1: My Courses
    const coursesBody = document.querySelector('#teacher-courses-table tbody');
    coursesBody.innerHTML = '';
    courses.forEach(c => {
        const enrolledCount = allEnrollments.filter(e => e.course_id === c.course_id).length;
        coursesBody.innerHTML += `
            <tr>
                <td><strong>${c.course_id}</strong></td>
                <td>${c.course_name}</td>
                <td><span class="badge">${c.category}</span></td>
                <td>${enrolledCount} students</td>
            </tr>
        `;
    });

    // Tab 2: Enrolled Students (JOIN Simulation)
    const studentsBody = document.querySelector('#teacher-students-table tbody');
    studentsBody.innerHTML = '';
    
    // Get all enrollments for courses taught by this teacher
    const teacherCourseIds = courses.map(c => c.course_id);
    const myStudents = allEnrollments.filter(e => teacherCourseIds.includes(e.course_id));

    if (myStudents.length === 0) {
        studentsBody.innerHTML = '<tr><td colspan="5">No students enrolled yet.</td></tr>';
    }

    myStudents.forEach(e => {
        const student = students.find(s => s.student_id === e.student_id);
        const course = courses.find(c => c.course_id === e.course_id);
        if(!student || !course) return;

        studentsBody.innerHTML += `
            <tr>
                <td>${student.student_id}</td>
                <td>${student.full_name}</td>
                <td>${course.course_name}</td>
                <td>
                    <div class="progress-bar-container" style="margin:0; width:100px;">
                        <div class="progress-bar" style="width: ${e.progress}%;"></div>
                    </div>
                </td>
                <td><button class="btn btn-outline btn-sm" onclick="alert('Sending message to ${student.full_name}')">Message</button></td>
            </tr>
        `;
    });
}

window.dropCourse = (enrollment_id) => {
    if(confirm('Are you sure you want to drop this course? The ENROLLMENTS record will be deleted.')) {
        db.delete('ENROLLMENTS', e => e.enrollment_id === enrollment_id);
        refreshDashboard();
    }
}

// ==========================================================================
//   8. COURSE PLAYER & ENROLLMENT LOGIC
// ==========================================================================
window.openCourseDetails = (courseId) => {
    activeCourseId = courseId;
    const course = db.find('COURSES', c => c.course_id === courseId)[0];
    if(!course) return;
    
    const teacher = db.find('TEACHERS', t => t.teacher_id === course.teacher_id)[0];
    
    document.getElementById('player-course-img').src = course.thumbnail;
    document.getElementById('player-duration').textContent = course.duration;
    document.getElementById('player-course-title').textContent = course.course_name;
    document.getElementById('player-instructor').textContent = teacher ? teacher.teacher_name : 'Unknown';
    
    // Check enrollment
    if (currentUser && currentUser.role === 'STUDENT') {
        const isEnrolled = db.find('ENROLLMENTS', e => e.student_id === currentUser.id && e.course_id === courseId).length > 0;
        const btnContainer = document.querySelector('.video-container');
        // Remove existing enroll button if any
        const existingBtn = document.getElementById('temp-enroll-btn');
        if(existingBtn) existingBtn.remove();
        
        if (!isEnrolled) {
            const enrollBtn = document.createElement('button');
            enrollBtn.id = 'temp-enroll-btn';
            enrollBtn.className = 'btn btn-primary btn-large';
            enrollBtn.style.position = 'absolute';
            enrollBtn.style.top = '50%';
            enrollBtn.style.left = '50%';
            enrollBtn.style.transform = 'translate(-50%, -50%)';
            enrollBtn.style.zIndex = '100';
            enrollBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Enroll in Course';
            enrollBtn.onclick = () => {
                const newEID = 'E' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
                db.insert('ENROLLMENTS', {
                    enrollment_id: newEID,
                    student_id: currentUser.id,
                    course_id: courseId,
                    enrollment_date: new Date().toISOString().split('T')[0],
                    progress: 0,
                    status: 'Active'
                });
                alert('Successfully inserted into ENROLLMENTS table!');
                enrollBtn.remove();
            };
            btnContainer.appendChild(enrollBtn);
        }
    }

    switchView('player');
};

function initPlayerTabs() {
    const tabBtns = document.querySelectorAll('.course-content-tabs .tab-btn');
    const tabPanes = document.querySelectorAll('.ptab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const target = btn.getAttribute('data-ptab');
            tabPanes.forEach(p => p.classList.remove('active'));
            document.getElementById(`ptab-${target}`).classList.add('active');
        });
    });

    const notesArea = document.getElementById('quick-notes');
    const saveBtn = document.getElementById('save-notes-btn');
    try { notesArea.value = localStorage.getItem('quickNotes') || ''; } catch(e){}
    
    saveBtn.addEventListener('click', () => {
        try { localStorage.setItem('quickNotes', notesArea.value); } catch(e){}
        saveBtn.textContent = 'Saved!';
        setTimeout(() => saveBtn.textContent = 'Save Notes', 2000);
    });
}

window.submitQuiz = () => {
    if(!currentUser || currentUser.role !== 'STUDENT') {
        alert("Only enrolled students can submit quizzes.");
        return;
    }
    const selected = document.querySelector('input[name="q1"]:checked');
    if(!selected) { alert("Please select an answer."); return; }
    
    const score = selected.value === 'SELECT' ? 100 : 0;
    
    // Insert into QUIZ_RESULTS
    db.insert('QUIZ_RESULTS', {
        result_id: 'Q' + Math.floor(Math.random() * 10000),
        student_id: currentUser.id,
        course_id: activeCourseId || 'C000',
        score: score,
        attempts: 1
    });

    alert(score === 100 ? "Correct! Database updated." : "Incorrect. Database recorded score 0.");
}

// ==========================================================================
//   9. ANALYTICS & INTERACTIVE TOOLS
// ==========================================================================
function renderAnalytics() {
    document.getElementById('stat-tot-students').textContent = db.getTable('STUDENTS').length;
    document.getElementById('stat-tot-teachers').textContent = db.getTable('TEACHERS').length;
    document.getElementById('stat-tot-enroll').textContent = db.getTable('ENROLLMENTS').length;
}

function initChart() {
    const ctx = document.getElementById('learningChart');
    if (!ctx || ctx.offsetParent === null) return;
    
    if (learningChartInstance) learningChartInstance.destroy();

    const isDark = currentTheme === 'dark';
    const textColor = isDark ? '#f8fafc' : '#1e293b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';

    // Mock aggregated data for DB presentation
    learningChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
            datasets: [{
                label: 'Total Enrollments (Aggregated)',
                data: [12, 19, 35, 50, db.getTable('ENROLLMENTS').length * 10],
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: textColor } } },
            scales: {
                y: { grid: { color: gridColor }, ticks: { color: textColor } },
                x: { grid: { display: false }, ticks: { color: textColor } }
            }
        }
    });
}

function initTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.innerHTML = currentTheme === 'light' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';

    themeBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        try { localStorage.setItem('theme', currentTheme); } catch(e){}
        themeBtn.innerHTML = currentTheme === 'light' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
        if(learningChartInstance) {
            learningChartInstance.destroy();
            initChart();
        }
    });
}

function initInteractiveTools() {
    // Planner
    const addBtn = document.getElementById('add-task-btn');
    const plannerList = document.getElementById('planner-tasks');
    if(addBtn) {
        addBtn.addEventListener('click', () => {
            const text = prompt("Enter new study goal:");
            if (text) {
                plannerList.innerHTML += `<div class="task-item"><input type="checkbox" id="t${Date.now()}"><label for="t${Date.now()}">${text}</label></div>`;
            }
        });
    }

    // Pomodoro
    const fabPom = document.getElementById('fab-pomodoro');
    const pomWin = document.getElementById('pomodoro-modal');
    if(fabPom) fabPom.addEventListener('click', () => pomWin.classList.toggle('active'));
    if(document.getElementById('close-pomodoro')) document.getElementById('close-pomodoro').addEventListener('click', () => pomWin.classList.remove('active'));

    // Chatbot
    const fabAi = document.getElementById('fab-ai');
    const aiCard = document.getElementById('hero-ai-card');
    const chatWin = document.getElementById('ai-chatbot');
    const chatIn = document.getElementById('chat-input');
    
    const openChat = () => { chatWin.classList.add('active'); chatIn.focus(); };
    if(fabAi) fabAi.addEventListener('click', () => chatWin.classList.toggle('active'));
    if(aiCard) aiCard.addEventListener('click', openChat);
    if(document.getElementById('close-chat')) document.getElementById('close-chat').addEventListener('click', () => chatWin.classList.remove('active'));

    const sendBtn = document.getElementById('send-chat');
    const msgs = document.getElementById('chat-messages');
    
    const handleSend = () => {
        const text = chatIn.value.trim();
        if(!text) return;
        msgs.innerHTML += `<div class="chat-message user">${text}</div>`;
        chatIn.value = '';
        msgs.scrollTop = msgs.scrollHeight;
        
        setTimeout(() => {
            msgs.innerHTML += `<div class="chat-message bot">Based on your query, running a SELECT statement on the COURSES table might help!</div>`;
            msgs.scrollTop = msgs.scrollHeight;
        }, 1000);
    };
    if(sendBtn) sendBtn.addEventListener('click', handleSend);
    if(chatIn) chatIn.addEventListener('keypress', (e) => { if(e.key === 'Enter') handleSend(); });
}
