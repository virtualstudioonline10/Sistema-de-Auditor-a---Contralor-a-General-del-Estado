class AuthenticationSystem {
    constructor() {
        this.storageKey = 'auditApp_users';
        this.sessionKey = 'auditApp_currentUser';
        this.users = this.loadUsers();
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkExistingSession();
        this.setupPasswordStrengthChecker();
        this.setupFormValidation();
    }

    checkExistingSession() {
        const savedSession = localStorage.getItem(this.sessionKey);
        if (savedSession) {
            try {
                const sessionData = JSON.parse(savedSession);
                if (this.isValidSession(sessionData)) {
                    this.currentUser = sessionData;
                    this.showMainApp();
                    return;
                }
            } catch (error) {
                console.error('Error loading session:', error);
            }
        }
        this.showAuthScreen();
    }

    isValidSession(sessionData) {
        // Check if session is not expired (24 hours)
        const sessionAge = Date.now() - sessionData.loginTime;
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours
        
        if (sessionAge > maxAge) {
            localStorage.removeItem(this.sessionKey);
            return false;
        }
        
        // Verify user still exists
        const user = this.users.find(u => u.id === sessionData.id);
        return user !== undefined;
    }

    loadUsers() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading users:', error);
            return [];
        }
    }

    saveUsers() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.users));
        } catch (error) {
            console.error('Error saving users:', error);
        }
    }

    showAuthScreen() {
        document.getElementById('authContainer').style.display = 'flex';
        document.getElementById('appContainer').style.display = 'none';
    }

    showMainApp() {
        document.getElementById('authContainer').style.display = 'none';
        document.getElementById('appContainer').style.display = 'flex';
        this.updateUserInterface();
        
        // Initialize the main app
        if (window.auditApp) {
            auditApp.loadInitialData();
        }
    }

    updateUserInterface() {
        if (this.currentUser) {
            document.getElementById('currentUserName').textContent = 
                `${this.currentUser.firstName} ${this.currentUser.lastName}`;
            document.getElementById('currentUserRole').textContent = 
                this.getRoleDisplayName(this.currentUser.role);
        }
    }

    showLoginForm() {
        document.getElementById('loginForm').classList.remove('hidden');
        document.getElementById('registerForm').classList.add('hidden');
        this.clearFormErrors();
    }

    showRegisterForm() {
        document.getElementById('loginForm').classList.add('hidden');
        document.getElementById('registerForm').classList.remove('hidden');
        this.clearFormErrors();
    }

    login(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = new FormData(form);
        const username = formData.get('username').trim();
        const password = formData.get('password');
        const remember = formData.get('remember');
        
        // Show loading state
        const loginButton = document.getElementById('loginButton');
        const originalText = loginButton.innerHTML;
        loginButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
        loginButton.disabled = true;
        
        // Simulate async login
        setTimeout(() => {
            const user = this.authenticateUser(username, password);
            
            if (user) {
                // Create session
                this.currentUser = {
                    id: user.id,
                    username: user.username,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.role,
                    license: user.license,
                    loginTime: Date.now(),
                    remember: remember
                };
                
                // Save session
                localStorage.setItem(this.sessionKey, JSON.stringify(this.currentUser));
                
                // Update user's last login
                user.lastLogin = new Date().toISOString();
                this.saveUsers();
                
                this.showSuccessMessage('¡Bienvenido al sistema!');
                
                setTimeout(() => {
                    this.showMainApp();
                }, 1000);
                
            } else {
                this.showError('loginFormElement', 'Usuario o contraseña incorrectos');
                loginButton.innerHTML = originalText;
                loginButton.disabled = false;
            }
        }, 1500); // Simulate network delay
        
        return false;
    }

    authenticateUser(username, password) {
        return this.users.find(user => 
            user.username === username && 
            user.password === this.hashPassword(password)
        );
    }

    register(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = new FormData(form);
        
        // Validate form
        if (!this.validateRegistrationForm(form, formData)) {
            return false;
        }
        
        // Show loading state
        const registerButton = document.getElementById('registerButton');
        const originalText = registerButton.innerHTML;
        registerButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creando cuenta...';
        registerButton.disabled = true;
        
        // Simulate async registration
        setTimeout(() => {
            try {
                const newUser = {
                    id: this.generateUserId(),
                    username: formData.get('username').trim(),
                    email: formData.get('email').trim(),
                    firstName: formData.get('firstName').trim(),
                    lastName: formData.get('lastName').trim(),
                    role: formData.get('role'),
                    license: formData.get('license').trim(),
                    password: this.hashPassword(formData.get('password')),
                    createdAt: new Date().toISOString(),
                    lastLogin: null,
                    isActive: true
                };
                
                this.users.push(newUser);
                this.saveUsers();
                
                this.showSuccessMessage('¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.');
                
                setTimeout(() => {
                    this.showLoginForm();
                    form.reset();
                }, 2000);
                
            } catch (error) {
                console.error('Error creating user:', error);
                this.showError('registerFormElement', 'Error al crear la cuenta. Inténtalo nuevamente.');
            }
            
            registerButton.innerHTML = originalText;
            registerButton.disabled = false;
        }, 2000);
        
        return false;
    }

    validateRegistrationForm(form, formData) {
        let isValid = true;
        
        // Clear previous errors
        this.clearFormErrors();
        
        const username = formData.get('username').trim();
        const email = formData.get('email').trim();
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        
        // Username validation
        if (!this.isValidUsername(username)) {
            this.showFieldError(form, 'username', 'El nombre de usuario debe tener entre 4-20 caracteres y solo contener letras, números y guiones');
            isValid = false;
        } else if (this.isUsernameTaken(username)) {
            this.showFieldError(form, 'username', 'Este nombre de usuario ya está en uso');
            isValid = false;
        }
        
        // Email validation
        if (this.isEmailTaken(email)) {
            this.showFieldError(form, 'email', 'Este correo electrónico ya está registrado');
            isValid = false;
        }
        
        // Password validation
        const passwordStrength = this.calculatePasswordStrength(password);
        if (passwordStrength.score < 3) {
            this.showFieldError(form, 'password', 'La contraseña debe ser más segura');
            isValid = false;
        }
        
        // Confirm password
        if (password !== confirmPassword) {
            this.showFieldError(form, 'confirmPassword', 'Las contraseñas no coinciden');
            isValid = false;
        }
        
        return isValid;
    }

    isValidUsername(username) {
        const usernameRegex = /^[a-zA-Z0-9_-]{4,20}$/;
        return usernameRegex.test(username);
    }

    isUsernameTaken(username) {
        return this.users.some(user => user.username === username);
    }

    isEmailTaken(email) {
        return this.users.some(user => user.email === email);
    }

    showFieldError(form, fieldName, message) {
        const field = form.querySelector(`[name="${fieldName}"]`);
        if (field) {
            field.classList.add('error');
            
            // Create or update error message
            let errorElement = form.querySelector(`.error-message[data-field="${fieldName}"]`);
            if (!errorElement) {
                errorElement = document.createElement('div');
                errorElement.className = 'error-message';
                errorElement.setAttribute('data-field', fieldName);
                field.parentNode.parentNode.appendChild(errorElement);
            }
            errorElement.textContent = message;
        }
    }

    showError(formId, message) {
        const form = document.getElementById(formId);
        let errorElement = form.querySelector('.auth-error');
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'auth-error';
            form.insertBefore(errorElement, form.firstChild);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }

    showSuccessMessage(message) {
        // Create success notification
        const notification = document.createElement('div');
        notification.className = 'auth-success';
        notification.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    clearFormErrors() {
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        document.querySelectorAll('.auth-error').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.form-input.error, .input-group input.error').forEach(el => {
            el.classList.remove('error');
        });
    }

    setupPasswordStrengthChecker() {
        const passwordInput = document.querySelector('#registerForm [name="password"]');
        const strengthIndicator = document.getElementById('passwordStrength');
        
        if (passwordInput && strengthIndicator) {
            passwordInput.addEventListener('input', (e) => {
                const password = e.target.value;
                const strength = this.calculatePasswordStrength(password);
                this.updatePasswordStrengthUI(strengthIndicator, strength);
            });
        }
    }

    calculatePasswordStrength(password) {
        let score = 0;
        let feedback = [];
        
        if (password.length === 0) {
            return { score: 0, feedback: ['Ingresa una contraseña'], level: 'none' };
        }
        
        // Length check
        if (password.length >= 8) score += 1;
        else feedback.push('Mínimo 8 caracteres');
        
        // Complexity checks
        if (/[a-z]/.test(password)) score += 1;
        else feedback.push('Incluye minúsculas');
        
        if (/[A-Z]/.test(password)) score += 1;
        else feedback.push('Incluye mayúsculas');
        
        if (/[0-9]/.test(password)) score += 1;
        else feedback.push('Incluye números');
        
        if (/[^a-zA-Z0-9]/.test(password)) score += 1;
        else feedback.push('Incluye símbolos');
        
        const levels = ['muy débil', 'débil', 'regular', 'buena', 'excelente'];
        const level = levels[Math.min(score, 4)];
        
        return { score, feedback, level };
    }

    updatePasswordStrengthUI(strengthIndicator, strength) {
        const bar = strengthIndicator.querySelector('.strength-fill');
        const text = strengthIndicator.querySelector('.strength-text');
        
        // Update bar width and color
        const percentage = (strength.score / 5) * 100;
        bar.style.width = `${percentage}%`;
        
        // Color coding
        const colors = ['#e53e3e', '#dd6b20', '#ed8936', '#38a169', '#25a83a'];
        bar.style.backgroundColor = colors[strength.score] || '#e2e8f0';
        
        // Update text
        if (strength.score === 0) {
            text.textContent = 'Ingresa una contraseña';
        } else {
            text.textContent = `Fortaleza: ${strength.level}`;
        }
    }

    setupFormValidation() {
        // Real-time username validation
        const usernameInput = document.querySelector('#registerForm [name="username"]');
        if (usernameInput) {
            usernameInput.addEventListener('blur', (e) => {
                const username = e.target.value.trim();
                if (username && !this.isValidUsername(username)) {
                    this.showFieldError(e.target.form, 'username', 'Formato inválido: 4-20 caracteres, letras, números y guiones');
                } else if (username && this.isUsernameTaken(username)) {
                    this.showFieldError(e.target.form, 'username', 'Este nombre de usuario ya está en uso');
                }
            });
        }
        
        // Real-time email validation
        const emailInput = document.querySelector('#registerForm [name="email"]');
        if (emailInput) {
            emailInput.addEventListener('blur', (e) => {
                const email = e.target.value.trim();
                if (email && this.isEmailTaken(email)) {
                    this.showFieldError(e.target.form, 'email', 'Este correo ya está registrado');
                }
            });
        }
        
        // Confirm password validation
        const confirmPasswordInput = document.querySelector('#registerForm [name="confirmPassword"]');
        const passwordInput = document.querySelector('#registerForm [name="password"]');
        
        if (confirmPasswordInput && passwordInput) {
            confirmPasswordInput.addEventListener('input', (e) => {
                if (e.target.value && e.target.value !== passwordInput.value) {
                    this.showFieldError(e.target.form, 'confirmPassword', 'Las contraseñas no coinciden');
                }
            });
        }
    }

    togglePassword(button) {
        const input = button.parentNode.querySelector('input');
        const icon = button.querySelector('i');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.className = 'fas fa-eye-slash';
        } else {
            input.type = 'password';
            icon.className = 'fas fa-eye';
        }
    }

    showTermsModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Términos y Condiciones</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="terms-content">
                            <h4>1. Uso del Sistema</h4>
                            <p>Este sistema está destinado exclusivamente para personal autorizado de la Contraloría General del Estado de Bolivia.</p>
                            
                            <h4>2. Responsabilidades del Usuario</h4>
                            <ul>
                                <li>Mantener la confidencialidad de las credenciales de acceso</li>
                                <li>Usar el sistema de manera profesional y ética</li>
                                <li>Reportar cualquier incidente de seguridad</li>
                                <li>No compartir información confidencial</li>
                            </ul>
                            
                            <h4>3. Seguridad de la Información</h4>
                            <p>Toda la información manejada en el sistema es de carácter confidencial y está sujeta a las normativas de la Contraloría General del Estado.</p>
                            
                            <h4>4. Privacidad</h4>
                            <p>Los datos personales serán tratados conforme a la Ley de Protección de Datos Personales y normativas vigentes.</p>
                            
                            <h4>5. Modificaciones</h4>
                            <p>La Contraloría General del Estado se reserva el derecho de modificar estos términos en cualquier momento.</p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="auditApp.closeModal()">Entendido</button>
                    </div>
                </div>
            </div>
        `;
        
        if (window.auditApp) {
            auditApp.showModal(modalHtml);
        } else {
            // Create a temporary modal container for auth screen
            let modalContainer = document.getElementById('authModalContainer');
            if (!modalContainer) {
                modalContainer = document.createElement('div');
                modalContainer.id = 'authModalContainer';
                document.body.appendChild(modalContainer);
            }
            modalContainer.innerHTML = modalHtml;
        }
    }

    logout() {
        if (confirm('¿Está seguro de cerrar sesión?')) {
            // Clear session
            localStorage.removeItem(this.sessionKey);
            this.currentUser = null;
            
            // Show auth screen
            this.showAuthScreen();
            
            // Clear forms
            document.getElementById('loginFormElement').reset();
            document.getElementById('registerFormElement').reset();
            this.clearFormErrors();
            
            this.showSuccessMessage('Sesión cerrada exitosamente');
        }
    }

    // Utility methods
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    hashPassword(password) {
        // Simple hash function - in production, use proper hashing
        let hash = 0;
        if (password.length === 0) return hash;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash.toString();
    }

    getRoleDisplayName(role) {
        const roleNames = {
            'auditor_senior': 'Auditor Senior',
            'auditor_junior': 'Auditor Junior',
            'supervisor': 'Supervisor de Auditoría',
            'coordinador': 'Coordinador de Área'
        };
        return roleNames[role] || role;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    hasRole(role) {
        return this.currentUser && this.currentUser.role === role;
    }
}

// Initialize authentication system
document.addEventListener('DOMContentLoaded', () => {
    window.authSystem = new AuthenticationSystem();
});