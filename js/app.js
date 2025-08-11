class AuditApp {
    constructor() {
        this.currentTab = 'dashboard';
        this.companyData = this.loadCompanyData();
        this.auditorData = this.loadAuditorData();
        this.storageKey = 'auditApp_data';
        this.version = '1.0.0';
        this.init();
    }

    init() {
        // Only initialize if user is authenticated
        if (window.authSystem && window.authSystem.isAuthenticated()) {
            this.setupEventListeners();
            this.setupSidebar();
            this.loadInitialData();
            this.initializeDataStorage();
            this.checkForUpdates();
        }
    }

    // Wait for authentication before starting
    waitForAuth() {
        if (window.authSystem && window.authSystem.isAuthenticated()) {
            this.init();
        } else {
            setTimeout(() => this.waitForAuth(), 100);
        }
    }

    initializeDataStorage() {
        // Initialize storage structure if it doesn't exist
        const existingData = localStorage.getItem(this.storageKey);
        if (!existingData) {
            const initialData = {
                version: this.version,
                audits: [],
                areas: [],
                risks: [],
                controls: [],
                lastBackup: null,
                settings: {
                    autoSave: true,
                    backupInterval: 24 * 60 * 60 * 1000, // 24 hours
                    theme: 'light',
                    language: 'es'
                }
            };
            this.saveToStorage(initialData);
        }
    }

    checkForUpdates() {
        const data = this.loadFromStorage();
        if (!data.version || data.version !== this.version) {
            this.performDataMigration(data);
        }
    }

    performDataMigration(oldData) {
        // Perform any necessary data migrations
        const migratedData = {
            ...oldData,
            version: this.version
        };
        this.saveToStorage(migratedData);
        this.showNotification('Sistema actualizado exitosamente', 'info');
    }

    saveToStorage(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving to storage:', error);
            this.showNotification('Error al guardar datos', 'error');
            return false;
        }
    }

    loadFromStorage() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading from storage:', error);
            return null;
        }
    }

    exportData() {
        const currentUser = window.authSystem.getCurrentUser();
        const data = {
            user: currentUser,
            company: this.companyData,
            auditor: this.auditorData,
            audits: window.planningModule?.audits || [],
            areas: window.criticalAreasModule?.areas || [],
            risks: window.riskModule?.risks || [],
            controls: window.controlModule?.controls || [],
            exportDate: new Date().toISOString(),
            version: this.version
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-data-${currentUser.username}-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('Datos exportados exitosamente');
    }

    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                
                if (!this.validateImportedData(importedData)) {
                    this.showNotification('Archivo de importación inválido', 'error');
                    return;
                }

                // Confirm import
                if (confirm('¿Está seguro de importar estos datos? Esto reemplazará todos los datos existentes.')) {
                    this.processImportedData(importedData);
                    this.showNotification('Datos importados exitosamente');
                    location.reload(); // Reload to refresh all modules
                }
            } catch (error) {
                console.error('Error importing data:', error);
                this.showNotification('Error al importar datos', 'error');
            }
        };
        reader.readAsText(file);
    }

    validateImportedData(data) {
        const requiredFields = ['company', 'auditor', 'audits', 'areas', 'risks', 'controls'];
        return requiredFields.every(field => data.hasOwnProperty(field));
    }

    processImportedData(data) {
        // Save company and auditor data
        this.saveCompanyData(data.company);
        this.saveAuditorData(data.auditor);

        // Update module data
        if (window.planningModule) {
            window.planningModule.audits = data.audits;
            window.planningModule.loadData();
        }
        if (window.criticalAreasModule) {
            window.criticalAreasModule.areas = data.areas;
            window.criticalAreasModule.loadData();
        }
        if (window.riskModule) {
            window.riskModule.risks = data.risks;
            window.riskModule.loadData();
        }
        if (window.controlModule) {
            window.controlModule.controls = data.controls;
            window.controlModule.loadData();
        }
    }

    showDataManagementModal() {
        const currentUser = window.authSystem.getCurrentUser();
        
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal large-modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Gestión de Datos</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="data-management-section">
                            <div class="user-info-section">
                                <h4>Usuario Actual</h4>
                                <p><strong>Nombre:</strong> ${currentUser.firstName} ${currentUser.lastName}</p>
                                <p><strong>Usuario:</strong> ${currentUser.username}</p>
                                <p><strong>Rol:</strong> ${window.authSystem.getRoleDisplayName(currentUser.role)}</p>
                            </div>
                            <hr style="margin: 1.5rem 0;">
                            
                            <div class="management-grid">
                                <div class="management-card">
                                    <div class="card-icon">
                                        <i class="fas fa-download"></i>
                                    </div>
                                    <div class="card-content">
                                        <h4>Exportar Datos</h4>
                                        <p>Descarga una copia de seguridad de todos los datos del sistema</p>
                                        <button class="btn btn-primary" onclick="auditApp.exportData()">
                                            <i class="fas fa-download"></i> Exportar
                                        </button>
                                    </div>
                                </div>
                                
                                <div class="management-card">
                                    <div class="card-icon">
                                        <i class="fas fa-upload"></i>
                                    </div>
                                    <div class="card-content">
                                        <h4>Importar Datos</h4>
                                        <p>Restaura datos desde un archivo de respaldo</p>
                                        <input type="file" id="importFile" accept=".json" style="display: none;" onchange="auditApp.handleFileImport(this)">
                                        <button class="btn btn-secondary" onclick="document.getElementById('importFile').click()">
                                            <i class="fas fa-upload"></i> Importar
                                        </button>
                                    </div>
                                </div>
                                
                                <div class="management-card">
                                    <div class="card-icon">
                                        <i class="fas fa-redo"></i>
                                    </div>
                                    <div class="card-content">
                                        <h4>Reiniciar Sistema</h4>
                                        <p>Reinicia el sistema completamente con valores por defecto</p>
                                        <button class="btn btn-warning" onclick="auditApp.showResetSystemModal()">
                                            <i class="fas fa-redo"></i> Reiniciar
                                        </button>
                                    </div>
                                </div>
                                
                                <div class="management-card">
                                    <div class="card-icon">
                                        <i class="fas fa-trash"></i>
                                    </div>
                                    <div class="card-content">
                                        <h4>Limpiar Datos</h4>
                                        <p>Elimina todos los datos del sistema (irreversible)</p>
                                        <button class="btn btn-danger" onclick="auditApp.clearAllData()">
                                            <i class="fas fa-trash"></i> Limpiar
                                        </button>
                                    </div>
                                </div>
                                
                                <div class="management-card">
                                    <div class="card-icon">
                                        <i class="fas fa-info-circle"></i>
                                    </div>
                                    <div class="card-content">
                                        <h4>Información del Sistema</h4>
                                        <p>Versión: ${this.version}</p>
                                        <p>Auditorías: ${window.planningModule?.audits.length || 0}</p>
                                        <p>Áreas Críticas: ${window.criticalAreasModule?.areas.length || 0}</p>
                                        <p>Riesgos: ${window.riskModule?.risks.length || 0}</p>
                                        <p>Controles: ${window.controlModule?.controls.length || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="auditApp.closeModal()">Cerrar</button>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml);
    }

    showResetSystemModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">
                            <i class="fas fa-redo text-warning"></i>
                            Reiniciar Sistema
                        </h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="reset-options">
                            <div class="alert alert-warning">
                                <i class="fas fa-exclamation-triangle"></i>
                                <strong>¡Advertencia!</strong> Esta acción reiniciará el sistema completamente.
                            </div>
                            
                            <p>Seleccione qué desea reiniciar:</p>
                            
                            <div class="reset-options-list">
                                <label class="reset-option">
                                    <input type="checkbox" id="resetCompanyData" checked>
                                    <span class="checkmark"></span>
                                    <div class="option-info">
                                        <h4>Datos de Empresa</h4>
                                        <p>Restaurar configuración de empresa a valores por defecto</p>
                                    </div>
                                </label>
                                
                                <label class="reset-option">
                                    <input type="checkbox" id="resetAuditorData" checked>
                                    <span class="checkmark"></span>
                                    <div class="option-info">
                                        <h4>Datos de Auditor</h4>
                                        <p>Restaurar configuración de auditor a valores por defecto</p>
                                    </div>
                                </label>
                                
                                <label class="reset-option">
                                    <input type="checkbox" id="resetAudits" checked>
                                    <span class="checkmark"></span>
                                    <div class="option-info">
                                        <h4>Auditorías</h4>
                                        <p>Eliminar todas las auditorías y restaurar datos de ejemplo</p>
                                    </div>
                                </label>
                                
                                <label class="reset-option">
                                    <input type="checkbox" id="resetAreas" checked>
                                    <span class="checkmark"></span>
                                    <div class="option-info">
                                        <h4>Áreas Críticas</h4>
                                        <p>Eliminar todas las áreas críticas y restaurar datos de ejemplo</p>
                                    </div>
                                </label>
                                
                                <label class="reset-option">
                                    <input type="checkbox" id="resetRisks" checked>
                                    <span class="checkmark"></span>
                                    <div class="option-info">
                                        <h4>Riesgos</h4>
                                        <p>Eliminar todos los riesgos y restaurar datos de ejemplo</p>
                                    </div>
                                </label>
                                
                                <label class="reset-option">
                                    <input type="checkbox" id="resetControls" checked>
                                    <span class="checkmark"></span>
                                    <div class="option-info">
                                        <h4>Controles</h4>
                                        <p>Eliminar todos los controles y restaurar datos de ejemplo</p>
                                    </div>
                                </label>
                            </div>
                            
                            <div class="reset-actions">
                                <button class="btn btn-secondary btn-sm" onclick="auditApp.selectAllResetOptions(true)">
                                    <i class="fas fa-check-double"></i> Seleccionar Todo
                                </button>
                                <button class="btn btn-secondary btn-sm" onclick="auditApp.selectAllResetOptions(false)">
                                    <i class="fas fa-times"></i> Deseleccionar Todo
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-warning" onclick="auditApp.confirmSystemReset()">
                            <i class="fas fa-redo"></i> Reiniciar Sistema
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml);
    }

    selectAllResetOptions(selectAll) {
        const checkboxes = document.querySelectorAll('.reset-options-list input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = selectAll;
        });
    }

    confirmSystemReset() {
        const selectedOptions = this.getSelectedResetOptions();
        
        if (selectedOptions.length === 0) {
            this.showNotification('Debe seleccionar al menos una opción para reiniciar', 'error');
            return;
        }

        const optionNames = selectedOptions.map(opt => {
            const labels = {
                resetCompanyData: 'Datos de Empresa',
                resetAuditorData: 'Datos de Auditor',
                resetAudits: 'Auditorías',
                resetAreas: 'Áreas Críticas',
                resetRisks: 'Riesgos',
                resetControls: 'Controles'
            };
            return labels[opt];
        }).join(', ');

        const confirmMessage = `¿Está seguro de reiniciar las siguientes opciones?\n\n${optionNames}\n\nEsta acción no se puede deshacer.`;
        
        if (confirm(confirmMessage)) {
            this.performSystemReset(selectedOptions);
        }
    }

    getSelectedResetOptions() {
        const options = ['resetCompanyData', 'resetAuditorData', 'resetAudits', 'resetAreas', 'resetRisks', 'resetControls'];
        return options.filter(option => document.getElementById(option)?.checked);
    }

    performSystemReset(selectedOptions) {
        const resetOperations = [];

        selectedOptions.forEach(option => {
            switch (option) {
                case 'resetCompanyData':
                    resetOperations.push(() => this.resetCompanyData());
                    break;
                case 'resetAuditorData':
                    resetOperations.push(() => this.resetAuditorData());
                    break;
                case 'resetAudits':
                    resetOperations.push(() => this.resetAuditsData());
                    break;
                case 'resetAreas':
                    resetOperations.push(() => this.resetAreasData());
                    break;
                case 'resetRisks':
                    resetOperations.push(() => this.resetRisksData());
                    break;
                case 'resetControls':
                    resetOperations.push(() => this.resetControlsData());
                    break;
            }
        });

        // Show progress modal
        this.showResetProgressModal(resetOperations);
    }

    showResetProgressModal(resetOperations) {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">
                            <i class="fas fa-cog fa-spin"></i>
                            Reiniciando Sistema
                        </h3>
                    </div>
                    <div class="modal-content">
                        <div class="reset-progress">
                            <div class="progress-bar-container">
                                <div class="progress-bar-full">
                                    <div class="progress-bar-fill" id="resetProgressBar" style="width: 0%"></div>
                                </div>
                                <span class="progress-text" id="resetProgressText">0%</span>
                            </div>
                            <div class="reset-status" id="resetStatus">Iniciando proceso de reinicio...</div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml);
        this.executeResetOperations(resetOperations);
    }

    async executeResetOperations(resetOperations) {
        const progressBar = document.getElementById('resetProgressBar');
        const progressText = document.getElementById('resetProgressText');
        const statusText = document.getElementById('resetStatus');

        for (let i = 0; i < resetOperations.length; i++) {
            const progress = ((i + 1) / resetOperations.length) * 100;
            
            statusText.textContent = `Ejecutando operación ${i + 1} de ${resetOperations.length}...`;
            
            try {
                await new Promise(resolve => {
                    resetOperations[i]();
                    setTimeout(resolve, 500); // Add small delay for visual feedback
                });
                
                progressBar.style.width = `${progress}%`;
                progressText.textContent = `${Math.round(progress)}%`;
                
            } catch (error) {
                console.error('Error during reset operation:', error);
                statusText.textContent = `Error en operación ${i + 1}`;
                this.showNotification('Error durante el reinicio del sistema', 'error');
                return;
            }
        }

        statusText.textContent = 'Reinicio completado exitosamente';
        
        setTimeout(() => {
            this.closeModal();
            this.showNotification('Sistema reiniciado exitosamente. La página se recargará.', 'success');
            
            setTimeout(() => {
                location.reload();
            }, 2000);
        }, 1000);
    }

    resetCompanyData() {
        const defaultCompany = {
            name: 'Gobierno Municipal de La Paz',
            ruc: '1020304050',
            address: 'Plaza Murillo, La Paz - Bolivia',
            phone: '(591-2) 2650000',
            email: 'info@lapaz.bo',
            representativeName: 'Juan Carlos Pereira',
            representativeTitle: 'Alcalde Municipal'
        };
        
        this.saveCompanyData(defaultCompany);
    }

    resetAuditorData() {
        const currentUser = window.authSystem.getCurrentUser();
        const defaultAuditor = {
            name: `${currentUser.firstName} ${currentUser.lastName}`,
            title: window.authSystem.getRoleDisplayName(currentUser.role),
            license: currentUser.license,
            email: currentUser.email,
            phone: '(591-2) 2337000',
            supervisor: 'María García López',
            supervisorTitle: 'Supervisor de Auditoría'
        };
        
        this.saveAuditorData(defaultAuditor);
    }

    resetAuditsData() {
        const currentUser = window.authSystem.getCurrentUser();
        const defaultAudits = [
            {
                id: 'AUD-2024-001',
                name: 'Auditoría de Tesorería Municipal',
                entity: 'Gobierno Municipal de La Paz',
                type: 'Financiera',
                startDate: '2024-03-01',
                endDate: '2024-05-30',
                status: 'active',
                progress: 35,
                auditor: `${currentUser.firstName} ${currentUser.lastName}`,
                priority: 'high'
            },
            {
                id: 'AUD-2024-002',
                name: 'Auditoría de Contrataciones',
                entity: 'Ministerio de Obras Públicas',
                type: 'Operacional',
                startDate: '2024-04-15',
                endDate: '2024-07-15',
                status: 'pending',
                progress: 0,
                auditor: `${currentUser.firstName} ${currentUser.lastName}`,
                priority: 'medium'
            }
        ];

        if (window.planningModule) {
            window.planningModule.audits = defaultAudits;
            window.planningModule.saveAuditsToStorage();
        }
    }

    resetAreasData() {
        const defaultAreas = [
            {
                id: 'AREA-001',
                name: 'Tesorería Municipal',
                process: 'Gestión de Ingresos',
                riskLevel: 'high',
                impact: 5,
                probability: 4,
                score: 20,
                status: 'active',
                lastUpdate: '2024-01-15',
                description: 'Proceso de recaudación y manejo de fondos públicos'
            },
            {
                id: 'AREA-002',
                name: 'Contrataciones Públicas',
                process: 'Procesos de Contratación',
                riskLevel: 'high',
                impact: 4,
                probability: 5,
                score: 20,
                status: 'active',
                lastUpdate: '2024-01-10',
                description: 'Procesos de adquisición de bienes y servicios'
            }
        ];

        if (window.criticalAreasModule) {
            window.criticalAreasModule.areas = defaultAreas;
        }
    }

    resetRisksData() {
        const defaultRisks = [
            {
                id: 'RISK-001',
                description: 'Fraude en manejo de fondos públicos',
                category: 'Financiero',
                probability: 4,
                impact: 5,
                level: 'high',
                status: 'active',
                owner: 'Tesorería Municipal',
                mitigation: 'Implementar controles de segregación de funciones',
                lastUpdate: '2024-01-15'
            },
            {
                id: 'RISK-002',
                description: 'Irregularidades en procesos de contratación',
                category: 'Operacional',
                probability: 5,
                impact: 4,
                level: 'high',
                status: 'active',
                owner: 'Unidad de Contrataciones',
                mitigation: 'Reforzar controles en evaluación de ofertas',
                lastUpdate: '2024-01-12'
            }
        ];

        if (window.riskModule) {
            window.riskModule.risks = defaultRisks;
        }
    }

    resetControlsData() {
        const defaultControls = [
            {
                id: 'CTRL-001',
                name: 'Autorización de Gastos',
                process: 'Tesorería',
                type: 'Preventivo',
                effectiveness: 85,
                lastEvaluation: '2024-01-15',
                status: 'effective',
                component: 'Actividades de Control',
                description: 'Control de autorización para gastos mayores a 10,000 Bs',
                frequency: 'Diaria'
            },
            {
                id: 'CTRL-002',
                name: 'Conciliación Bancaria',
                process: 'Contabilidad',
                type: 'Detectivo',
                effectiveness: 92,
                lastEvaluation: '2024-01-20',
                status: 'effective',
                component: 'Actividades de Control',
                description: 'Conciliación mensual de cuentas bancarias',
                frequency: 'Mensual'
            }
        ];

        const defaultCosoComponents = [
            {
                name: 'Ambiente de Control',
                score: 78,
                status: 'good',
                controls: 3
            },
            {
                name: 'Evaluación de Riesgos',
                score: 82,
                status: 'good',
                controls: 2
            },
            {
                name: 'Actividades de Control',
                score: 85,
                status: 'excellent',
                controls: 5
            },
            {
                name: 'Información y Comunicación',
                score: 88,
                status: 'excellent',
                controls: 4
            },
            {
                name: 'Monitoreo',
                score: 75,
                status: 'good',
                controls: 3
            }
        ];

        if (window.controlModule) {
            window.controlModule.controls = defaultControls;
            window.controlModule.cosoComponents = defaultCosoComponents;
        }
    }

    handleFileImport(input) {
        if (input.files && input.files[0]) {
            this.importData(input.files[0]);
        }
    }

    clearAllData() {
        if (confirm('¿Está seguro de eliminar TODOS los datos? Esta acción no se puede deshacer.')) {
            if (confirm('Esta acción eliminará permanentemente todas las auditorías, áreas críticas, riesgos y controles. ¿Continuar?')) {
                localStorage.removeItem(this.storageKey);
                localStorage.removeItem('auditCompanyData');
                localStorage.removeItem('auditAuditorData');
                this.showNotification('Todos los datos han sido eliminados');
                setTimeout(() => location.reload(), 2000);
            }
        }
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Sidebar toggle
        document.getElementById('toggleSidebar').addEventListener('click', () => {
            this.toggleSidebar();
        });

        // Close modals on overlay click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeModal();
            }
        });

        // Handle escape key for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });

        // Auto-save functionality
        setInterval(() => {
            this.autoSave();
        }, 30000); // Auto-save every 30 seconds

        // Add search functionality
        this.setupGlobalSearch();
    }

    setupGlobalSearch() {
        // Create search input if it doesn't exist
        const headerRight = document.querySelector('.header-right');
        if (!document.getElementById('globalSearch')) {
            const searchContainer = document.createElement('div');
            searchContainer.className = 'search-container';
            searchContainer.innerHTML = `
                <input type="text" id="globalSearch" placeholder="Buscar..." class="search-input">
                <i class="fas fa-search search-icon"></i>
            `;
            headerRight.insertBefore(searchContainer, headerRight.firstChild);

            // Add search functionality
            document.getElementById('globalSearch').addEventListener('input', (e) => {
                this.performGlobalSearch(e.target.value);
            });
        }
    }

    performGlobalSearch(query) {
        if (!query.trim()) return;

        const results = [];
        
        // Search in audits
        if (window.planningModule?.audits) {
            window.planningModule.audits.forEach(audit => {
                if (this.matchesQuery(audit, query, ['name', 'entity', 'auditor'])) {
                    results.push({ type: 'audit', data: audit, tab: 'planning' });
                }
            });
        }

        // Search in areas
        if (window.criticalAreasModule?.areas) {
            window.criticalAreasModule.areas.forEach(area => {
                if (this.matchesQuery(area, query, ['name', 'process', 'description'])) {
                    results.push({ type: 'area', data: area, tab: 'critical-areas' });
                }
            });
        }

        // Search in risks
        if (window.riskModule?.risks) {
            window.riskModule.risks.forEach(risk => {
                if (this.matchesQuery(risk, query, ['description', 'category', 'owner'])) {
                    results.push({ type: 'risk', data: risk, tab: 'risk-assessment' });
                }
            });
        }

        // Search in controls
        if (window.controlModule?.controls) {
            window.controlModule.controls.forEach(control => {
                if (this.matchesQuery(control, query, ['name', 'process', 'description'])) {
                    results.push({ type: 'control', data: control, tab: 'internal-control' });
                }
            });
        }

        this.showSearchResults(results, query);
    }

    matchesQuery(obj, query, fields) {
        const searchText = query.toLowerCase();
        return fields.some(field => 
            obj[field] && obj[field].toLowerCase().includes(searchText)
        );
    }

    showSearchResults(results, query) {
        if (results.length === 0) {
            this.showNotification(`No se encontraron resultados para "${query}"`, 'info');
            return;
        }

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Resultados de búsqueda: "${query}"</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="search-results">
                            ${results.map(result => `
                                <div class="search-result-item" onclick="auditApp.goToSearchResult('${result.tab}', '${result.data.id}')">
                                    <div class="result-type">${this.getResultTypeLabel(result.type)}</div>
                                    <div class="result-title">${result.data.name || result.data.description?.substring(0, 50) + '...'}</div>
                                    <div class="result-subtitle">${this.getResultSubtitle(result)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="auditApp.closeModal()">Cerrar</button>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml);
    }

    getResultTypeLabel(type) {
        const labels = {
            'audit': 'Auditoría',
            'area': 'Área Crítica',
            'risk': 'Riesgo',
            'control': 'Control'
        };
        return labels[type] || type;
    }

    getResultSubtitle(result) {
        switch (result.type) {
            case 'audit':
                return result.data.entity;
            case 'area':
                return result.data.process;
            case 'risk':
                return result.data.category;
            case 'control':
                return result.data.process;
            default:
                return '';
        }
    }

    goToSearchResult(tab, id) {
        this.switchTab(tab);
        this.closeModal();
        
        // Highlight the result after a short delay
        setTimeout(() => {
            const element = document.querySelector(`[data-id="${id}"]`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
                element.classList.add('highlighted');
                setTimeout(() => element.classList.remove('highlighted'), 3000);
            }
        }, 500);
    }

    autoSave() {
        if (!window.authSystem.isAuthenticated()) return;
        
        const data = {
            audits: window.planningModule?.audits || [],
            areas: window.criticalAreasModule?.areas || [],
            risks: window.riskModule?.risks || [],
            controls: window.controlModule?.controls || [],
            lastSave: new Date().toISOString()
        };
        
        this.saveToStorage(data);
    }

    setupSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mediaQuery = window.matchMedia('(max-width: 768px)');
        
        if (mediaQuery.matches) {
            sidebar.classList.add('collapsed');
        }

        mediaQuery.addEventListener('change', (e) => {
            if (e.matches) {
                sidebar.classList.add('collapsed');
            }
        });
    }

    switchTab(tabName) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'planning': 'Planificación de Auditoría',
            'critical-areas': 'Matriz de Áreas Críticas',
            'risk-assessment': 'Evaluación de Riesgos',
            'internal-control': 'Control Interno',
            'reports': 'Informes'
        };
        document.getElementById('pageTitle').textContent = titles[tabName];

        // Show/hide tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        this.currentTab = tabName;
        this.loadTabData(tabName);
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('collapsed');
    }

    loadTabData(tabName) {
        switch (tabName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'planning':
                if (window.planningModule) {
                    planningModule.loadData();
                }
                break;
            case 'critical-areas':
                if (window.criticalAreasModule) {
                    criticalAreasModule.loadData();
                }
                break;
            case 'risk-assessment':
                if (window.riskModule) {
                    riskModule.loadData();
                }
                break;
            case 'internal-control':
                if (window.controlModule) {
                    controlModule.loadData();
                }
                break;
        }
    }

    loadCompanyData() {
        const defaultCompany = {
            name: 'Gobierno Municipal de La Paz',
            ruc: '1020304050',
            address: 'Plaza Murillo, La Paz - Bolivia',
            phone: '(591-2) 2650000',
            email: 'info@lapaz.bo',
            representativeName: 'Juan Carlos Pereira',
            representativeTitle: 'Alcalde Municipal'
        };
        
        const saved = localStorage.getItem('auditCompanyData');
        return saved ? JSON.parse(saved) : defaultCompany;
    }

    loadAuditorData() {
        // Use current user data if available
        if (window.authSystem && window.authSystem.isAuthenticated()) {
            const currentUser = window.authSystem.getCurrentUser();
            const defaultAuditor = {
                name: `${currentUser.firstName} ${currentUser.lastName}`,
                title: window.authSystem.getRoleDisplayName(currentUser.role),
                license: currentUser.license,
                email: currentUser.email,
                phone: '(591-2) 2337000',
                supervisor: 'María García López',
                supervisorTitle: 'Supervisor de Auditoría'
            };
            
            const saved = localStorage.getItem('auditAuditorData');
            return saved ? JSON.parse(saved) : defaultAuditor;
        }
        
        // Fallback for when auth system is not ready
        const defaultAuditor = {
            name: 'Juan Pérez Miranda',
            title: 'Auditor Senior',
            license: 'AUD-2024-001',
            email: 'juan.perez@contraloria.gob.bo',
            phone: '(591-2) 2337000',
            supervisor: 'María García López',
            supervisorTitle: 'Supervisor de Auditoría'
        };
        
        const saved = localStorage.getItem('auditAuditorData');
        return saved ? JSON.parse(saved) : defaultAuditor;
    }

    saveCompanyData(data) {
        this.companyData = data;
        localStorage.setItem('auditCompanyData', JSON.stringify(data));
    }

    saveAuditorData(data) {
        this.auditorData = data;
        localStorage.setItem('auditAuditorData', JSON.stringify(data));
    }

    showCompanyConfigModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal large-modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Configuración de Empresa</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="companyConfigForm" onsubmit="return auditApp.validateCompanyForm(event)">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Nombre de la Empresa/Entidad *</label>
                                    <input type="text" class="form-input" name="name" value="${this.companyData.name}" required minlength="3" maxlength="100">
                                    <div class="form-error" id="name-error"></div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">RUC/NIT *</label>
                                    <input type="text" class="form-input" name="ruc" value="${this.companyData.ruc}" required pattern="[0-9]+" minlength="7" maxlength="15">
                                    <div class="form-error" id="ruc-error"></div>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Dirección *</label>
                                <input type="text" class="form-input" name="address" value="${this.companyData.address}" required minlength="10" maxlength="200">
                                <div class="form-error" id="address-error"></div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Teléfono</label>
                                    <input type="tel" class="form-input" name="phone" value="${this.companyData.phone}" pattern="[0-9\-\+\(\) ]+">
                                    <div class="form-error" id="phone-error"></div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Correo Electrónico</label>
                                    <input type="email" class="form-input" name="email" value="${this.companyData.email}">
                                    <div class="form-error" id="email-error"></div>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Representante Legal *</label>
                                    <input type="text" class="form-input" name="representativeName" value="${this.companyData.representativeName}" required minlength="3" maxlength="50">
                                    <div class="form-error" id="representativeName-error"></div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Cargo del Representante *</label>
                                    <input type="text" class="form-input" name="representativeTitle" value="${this.companyData.representativeTitle}" required minlength="3" maxlength="50">
                                    <div class="form-error" id="representativeTitle-error"></div>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="auditApp.saveCompanyConfig()">Guardar Configuración</button>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml);
        this.setupFormValidation();
    }

    validateCompanyForm(event) {
        event.preventDefault();
        const form = event.target;
        let isValid = true;

        // Clear previous errors
        form.querySelectorAll('.form-error').forEach(error => error.textContent = '');
        form.querySelectorAll('.form-input').forEach(input => input.classList.remove('error'));

        // Validate each field
        const validations = {
            name: {
                required: true,
                minLength: 3,
                maxLength: 100,
                message: 'El nombre debe tener entre 3 y 100 caracteres'
            },
            ruc: {
                required: true,
                pattern: /^[0-9]+$/,
                minLength: 7,
                maxLength: 15,
                message: 'El RUC/NIT debe contener solo números y tener entre 7 y 15 dígitos'
            },
            address: {
                required: true,
                minLength: 10,
                maxLength: 200,
                message: 'La dirección debe tener entre 10 y 200 caracteres'
            },
            phone: {
                pattern: /^[0-9\-\+\(\) ]+$/,
                message: 'Formato de teléfono inválido'
            },
            email: {
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Formato de correo electrónico inválido'
            },
            representativeName: {
                required: true,
                minLength: 3,
                maxLength: 50,
                message: 'El nombre del representante debe tener entre 3 y 50 caracteres'
            },
            representativeTitle: {
                required: true,
                minLength: 3,
                maxLength: 50,
                message: 'El cargo debe tener entre 3 y 50 caracteres'
            }
        };

        Object.keys(validations).forEach(fieldName => {
            const field = form[fieldName];
            const validation = validations[fieldName];
            const errorElement = document.getElementById(`${fieldName}-error`);

            if (!this.validateField(field, validation)) {
                isValid = false;
                field.classList.add('error');
                errorElement.textContent = validation.message;
            }
        });

        return isValid;
    }

    validateField(field, validation) {
        const value = field.value.trim();

        if (validation.required && !value) return false;
        if (validation.minLength && value.length < validation.minLength) return false;
        if (validation.maxLength && value.length > validation.maxLength) return false;
        if (validation.pattern && value && !validation.pattern.test(value)) return false;

        return true;
    }

    setupFormValidation() {
        // Real-time validation
        document.querySelectorAll('.form-input').forEach(input => {
            input.addEventListener('blur', () => {
                this.validateSingleField(input);
            });
        });
    }

    validateSingleField(input) {
        // Implementation would validate individual fields
        input.classList.remove('error');
        const errorElement = document.getElementById(`${input.name}-error`);
        if (errorElement) errorElement.textContent = '';
    }

    showAuditorConfigModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal large-modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Configuración de Auditor</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="auditorConfigForm">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Nombre Completo del Auditor</label>
                                    <input type="text" class="form-input" name="name" value="${this.auditorData.name}" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Cargo/Título</label>
                                    <input type="text" class="form-input" name="title" value="${this.auditorData.title}" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Licencia/Matrícula</label>
                                    <input type="text" class="form-input" name="license" value="${this.auditorData.license}" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Teléfono</label>
                                    <input type="text" class="form-input" name="phone" value="${this.auditorData.phone}">
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Correo Electrónico</label>
                                <input type="email" class="form-input" name="email" value="${this.auditorData.email}" required>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Supervisor</label>
                                    <input type="text" class="form-input" name="supervisor" value="${this.auditorData.supervisor}" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Cargo del Supervisor</label>
                                    <input type="text" class="form-input" name="supervisorTitle" value="${this.auditorData.supervisorTitle}" required>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="auditApp.saveAuditorConfig()">Guardar Configuración</button>
                    </div>
                </div>
            </div>
        `;

        this.showModal(modalHtml);
    }

    saveCompanyConfig() {
        const form = document.getElementById('companyConfigForm');
        const formData = new FormData(form);
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const companyData = {
            name: formData.get('name'),
            ruc: formData.get('ruc'),
            address: formData.get('address'),
            phone: formData.get('phone'),
            email: formData.get('email'),
            representativeName: formData.get('representativeName'),
            representativeTitle: formData.get('representativeTitle')
        };

        this.saveCompanyData(companyData);
        this.updateHeaderInfo();
        this.closeModal();
        this.showNotification('Configuración de empresa guardada exitosamente');
    }

    saveAuditorConfig() {
        const form = document.getElementById('auditorConfigForm');
        const formData = new FormData(form);
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const auditorData = {
            name: formData.get('name'),
            title: formData.get('title'),
            license: formData.get('license'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            supervisor: formData.get('supervisor'),
            supervisorTitle: formData.get('supervisorTitle')
        };

        this.saveAuditorData(auditorData);
        this.updateHeaderInfo();
        this.closeModal();
        this.showNotification('Configuración de auditor guardada exitosamente');
    }

    updateHeaderInfo() {
        // This will be called after authentication, so it's handled by the auth system
    }

    loadInitialData() {
        this.loadDashboardData();
        // Header info is updated by auth system
    }

    loadDashboardData() {
        // Update dashboard statistics
        this.updateDashboardStats();
        this.updateRecentAlerts();
    }

    updateDashboardStats() {
        // This would typically fetch data from an API
        const stats = {
            activeAudits: 5,
            identifiedAreas: 12,
            highRisks: 8
        };

        // Update progress bars with animation
        setTimeout(() => {
            const progressBars = document.querySelectorAll('.progress-fill');
            progressBars.forEach((bar, index) => {
                const percentages = ['85%', '65%'];
                if (percentages[index]) {
                    bar.style.width = percentages[index];
                }
            });
        }, 500);
    }

    updateRecentAlerts() {
        const alerts = [
            {
                icon: 'fas fa-exclamation-triangle',
                class: 'text-warning',
                message: 'Nuevo riesgo identificado en Tesorería',
                time: 'hace 2 horas'
            },
            {
                icon: 'fas fa-check-circle',
                class: 'text-success',
                message: 'Matriz de riesgos actualizada',
                time: 'hace 1 día'
            }
        ];

        // Update alert items if needed
    }

    // Modal utilities
    showModal(modalHtml) {
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.innerHTML = modalHtml;
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modalContainer = document.getElementById('modalContainer');
        const overlay = modalContainer.querySelector('.modal-overlay');
        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => {
                modalContainer.innerHTML = '';
                document.body.style.overflow = 'auto';
            }, 300);
        }
    }

    // Utility functions
    formatDate(date) {
        return new Intl.DateTimeFormat('es-BO', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(new Date(date));
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('es-BO', {
            style: 'currency',
            currency: 'BOB'
        }).format(amount);
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation' : 'info'}-circle"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // Add styles if not exists
        if (!document.getElementById('notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 1rem 1.5rem;
                    background: white;
                    border-radius: 0.5rem;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    z-index: 3000;
                    animation: slideInRight 0.3s ease;
                }
                .notification-success { border-left: 4px solid #38a169; }
                .notification-error { border-left: 4px solid #e53e3e; }
                .notification-info { border-left: 4px solid #4299e1; }
                .notification-success i { color: #38a169; }
                .notification-error i { color: #e53e3e; }
                .notification-info i { color: #4299e1; }
                @keyframes slideInRight {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
            `;
            document.head.appendChild(styles);
        }

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);

        // Add slideOutRight animation
        const slideOutStyle = document.createElement('style');
        slideOutStyle.textContent = `
            @keyframes slideOutRight {
                from { transform: translateX(0); }
                to { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(slideOutStyle);
    }
}

// Initialize the app when DOM is loaded and user is authenticated
document.addEventListener('DOMContentLoaded', () => {
    window.auditApp = new AuditApp();
    // The app will wait for authentication before initializing
    auditApp.waitForAuth();
});