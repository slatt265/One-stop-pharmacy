// Patient Portal Functionality
class PatientPortal {
    constructor() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.bindEvents();
        this.loadSampleData();
    }

    checkAuthentication() {
        // Check if user is logged in (in a real app, this would check tokens/sessions)
        const savedUser = localStorage.getItem('medicare-current-user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.isAuthenticated = true;
            this.showDashboard();
        } else {
            this.showAuth();
        }
    }

    bindEvents() {
        // Login form
        const loginForm = document.getElementById('login-form-element');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Register form
        const registerForm = document.getElementById('register-form-element');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Password strength
        const passwordInput = document.querySelector('#register-form input[type="password"]');
        if (passwordInput) {
            passwordInput.addEventListener('input', (e) => this.checkPasswordStrength(e.target.value));
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');

        try {
            // Show loading state
            const submitBtn = e.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<div class="spinner"></div>';
            submitBtn.disabled = true;

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            // For demo purposes, accept any email/password
            if (email && password) {
                this.currentUser = {
                    id: 1,
                    firstName: 'John',
                    lastName: 'Doe',
                    email: email,
                    phone: '(555) 123-4567',
                    dateOfBirth: '1985-06-15',
                    gender: 'male',
                    joinDate: '2023-01-15'
                };

                // Save to localStorage
                localStorage.setItem('medicare-current-user', JSON.stringify(this.currentUser));
                
                this.isAuthenticated = true;
                this.showDashboard();
                this.showNotification('Successfully signed in!', 'success');
            } else {
                throw new Error('Please fill in all fields');
            }

        } catch (error) {
            this.showNotification(error.message || 'Login failed. Please try again.', 'error');
        } finally {
            // Reset button
            const submitBtn = e.target.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const firstName = formData.get('firstName');
        const lastName = formData.get('lastName');
        const email = formData.get('email');
        const password = formData.get('password');

        try {
            // Show loading state
            const submitBtn = e.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<div class="spinner"></div>';
            submitBtn.disabled = true;

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));

            // For demo purposes, create user
            this.currentUser = {
                id: Date.now(),
                firstName: firstName,
                lastName: lastName,
                email: email,
                phone: formData.get('phone'),
                dateOfBirth: formData.get('dateOfBirth'),
                gender: formData.get('gender'),
                joinDate: new Date().toISOString().split('T')[0]
            };

            // Save to localStorage
            localStorage.setItem('medicare-current-user', JSON.stringify(this.currentUser));
            
            this.isAuthenticated = true;
            this.showDashboard();
            this.showNotification('Account created successfully!', 'success');

        } catch (error) {
            this.showNotification('Registration failed. Please try again.', 'error');
        } finally {
            // Reset button
            const submitBtn = e.target.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }
    }

    checkPasswordStrength(password) {
        const strengthDiv = document.getElementById('password-strength');
        if (!strengthDiv) return;

        let strength = 0;
        let text = 'Weak';

        // Length check
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;

        // Character variety checks
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;

        // Determine strength level
        if (strength >= 5) {
            text = 'Strong';
            strengthDiv.className = 'password-strength strong';
        } else if (strength >= 3) {
            text = 'Medium';
            strengthDiv.className = 'password-strength medium';
        } else {
            text = 'Weak';
            strengthDiv.className = 'password-strength weak';
        }

        // Update text
        const textSpan = strengthDiv.querySelector('.strength-text');
        if (textSpan) {
            textSpan.textContent = text;
        }
    }

    showAuth() {
        const authSection = document.getElementById('auth-section');
        const dashboardSection = document.getElementById('dashboard-section');
        
        if (authSection) authSection.style.display = 'block';
        if (dashboardSection) dashboardSection.style.display = 'none';
    }

    showDashboard() {
        const authSection = document.getElementById('auth-section');
        const dashboardSection = document.getElementById('dashboard-section');
        
        if (authSection) authSection.style.display = 'none';
        if (dashboardSection) dashboardSection.style.display = 'block';

        this.updateDashboard();
    }

    updateDashboard() {
        if (!this.currentUser) return;

        // Update patient name
        const patientNameElements = document.querySelectorAll('#patient-name, #sidebar-patient-name');
        patientNameElements.forEach(el => {
            el.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        });

        // Load dashboard data
        this.loadDashboardData();
    }

    loadSampleData() {
        // This would typically come from an API
        this.sampleData = {
            activePrescriptions: 2,
            upcomingRefills: 1,
            pendingDeliveries: 1,
            unreadMessages: 0,
            activities: [
                {
                    type: 'refill',
                    title: 'Prescription Refilled',
                    description: 'Lisinopril 10mg has been refilled',
                    time: '2 hours ago',
                    icon: 'fas fa-prescription-bottle'
                },
                {
                    type: 'delivery',
                    title: 'Delivery Scheduled',
                    description: 'Your medications are scheduled for delivery tomorrow',
                    time: '5 hours ago',
                    icon: 'fas fa-truck'
                },
                {
                    type: 'message',
                    title: 'New Message',
                    description: 'You have a new message from your pharmacist',
                    time: '1 day ago',
                    icon: 'fas fa-comment-medical'
                },
                {
                    type: 'prescription',
                    title: 'New Prescription',
                    description: 'Dr. Smith added a new prescription to your profile',
                    time: '2 days ago',
                    icon: 'fas fa-file-medical'
                }
            ]
        };
    }

    loadDashboardData() {
        // Update quick stats
        document.getElementById('active-rx-count').textContent = this.sampleData.activePrescriptions;
        document.getElementById('upcoming-refills').textContent = this.sampleData.upcomingRefills;
        document.getElementById('delivery-status').textContent = this.sampleData.pendingDeliveries;
        document.getElementById('unread-messages').textContent = this.sampleData.unreadMessages;

        // Load activities
        this.loadActivities();
    }

    loadActivities() {
        const activityList = document.getElementById('activity-list');
        if (!activityList) return;

        activityList.innerHTML = this.sampleData.activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-description">${activity.description}</div>
                </div>
                <div class="activity-time">${activity.time}</div>
            </div>
        `).join('');
    }

    // Form Management
    showLoginForm() {
        document.getElementById('login-form').style.display = 'block';
        document.getElementById('register-form').style.display = 'none';
    }

    showRegisterForm() {
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'block';
    }

    // Dashboard Actions
    syncData() {
        this.showNotification('Syncing your health data...', 'info');
        
        // Simulate sync
        setTimeout(() => {
            this.loadDashboardData();
            this.showNotification('Data synced successfully!', 'success');
        }, 2000);
    }

    printRecords() {
        this.showNotification('Preparing your records for printing...', 'info');
        // In a real app, this would generate a PDF or open print dialog
    }

    editProfile() {
        this.showNotification('Edit profile feature coming soon!', 'info');
    }

    logout() {
        // Clear user data
        localStorage.removeItem('medicare-current-user');
        this.currentUser = null;
        this.isAuthenticated = false;
        
        this.showAuth();
        this.showNotification('You have been signed out.', 'info');
    }

    scheduleDelivery() {
        this.showNotification('Delivery scheduling feature coming soon!', 'info');
    }

    viewRecords() {
        this.showNotification('Medical records viewer coming soon!', 'info');
    }

    updateHealthInfo() {
        this.showNotification('Health information update feature coming soon!', 'info');
    }

    // Utility Methods
    showNotification(message, type) {
        if (window.showNotification) {
            window.showNotification(message, type);
        } else {
            alert(message);
        }
    }
}

// Initialize patient portal when loaded
window.addEventListener('pageLoaded', (e) => {
    if (e.detail.page === 'patient-portal') {
        window.patientPortal = new PatientPortal();
    }
});