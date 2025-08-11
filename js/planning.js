class PlanningModule {
    constructor() {
        this.audits = this.loadAuditsFromStorage() || [
            {
                id: 'AUD-2024-001',
                name: 'Auditoría de Tesorería Municipal',
                entity: 'Gobierno Municipal de La Paz',
                type: 'Financiera',
                startDate: '2024-03-01',
                endDate: '2024-05-30',
                status: 'active',
                progress: 35,
                auditor: 'Juan Pérez',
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
                auditor: 'María García',
                priority: 'medium'
            },
            {
                id: 'AUD-2024-003',
                name: 'Auditoría de Recursos Humanos',
                entity: 'Universidad Pública',
                type: 'Administrativa',
                startDate: '2024-02-01',
                endDate: '2024-04-30',
                status: 'completed',
                progress: 100,
                auditor: 'Carlos López',
                priority: 'low'
            }
        ];
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Add filter and sort functionality
        this.setupFilters();
    }

    setupFilters() {
        // Add filter controls if not already present
        if (!document.getElementById('auditFilters')) {
            const planningSection = document.getElementById('planning');
            const filterHtml = `
                <div class="filters-container" id="auditFilters">
                    <div class="filter-group">
                        <select id="statusFilter" class="filter-select" onchange="planningModule.applyFilters()">
                            <option value="">Todos los estados</option>
                            <option value="active">Activa</option>
                            <option value="pending">Pendiente</option>
                            <option value="completed">Completada</option>
                            <option value="suspended">Suspendida</option>
                        </select>
                        <select id="typeFilter" class="filter-select" onchange="planningModule.applyFilters()">
                            <option value="">Todos los tipos</option>
                            <option value="Financiera">Financiera</option>
                            <option value="Operacional">Operacional</option>
                            <option value="Administrativa">Administrativa</option>
                            <option value="Tecnológica">Tecnológica</option>
                            <option value="Ambiental">Ambiental</option>
                        </select>
                        <input type="text" id="auditorFilter" placeholder="Filtrar por auditor" class="filter-input" oninput="planningModule.applyFilters()">
                    </div>
                </div>
            `;
            planningSection.querySelector('.section-header').insertAdjacentHTML('afterend', filterHtml);
        }
    }

    applyFilters() {
        const statusFilter = document.getElementById('statusFilter')?.value || '';
        const typeFilter = document.getElementById('typeFilter')?.value || '';
        const auditorFilter = document.getElementById('auditorFilter')?.value.toLowerCase() || '';

        let filteredAudits = this.audits;

        if (statusFilter) {
            filteredAudits = filteredAudits.filter(audit => audit.status === statusFilter);
        }
        if (typeFilter) {
            filteredAudits = filteredAudits.filter(audit => audit.type === typeFilter);
        }
        if (auditorFilter) {
            filteredAudits = filteredAudits.filter(audit => 
                audit.auditor.toLowerCase().includes(auditorFilter)
            );
        }

        this.renderAuditList(filteredAudits);
    }

    loadAuditsFromStorage() {
        try {
            const data = auditApp.loadFromStorage();
            return data?.audits || null;
        } catch (error) {
            console.error('Error loading audits from storage:', error);
            return null;
        }
    }

    saveAuditsToStorage() {
        try {
            const data = auditApp.loadFromStorage() || {};
            data.audits = this.audits;
            auditApp.saveToStorage(data);
        } catch (error) {
            console.error('Error saving audits to storage:', error);
        }
    }

    loadData() {
        this.renderAuditList();
        this.renderTimeline();
    }

    renderAuditList() {
        const container = document.getElementById('auditList');
        if (!container) return;

        container.innerHTML = this.audits.map(audit => `
            <div class="audit-item" data-id="${audit.id}">
                <div class="audit-header">
                    <div>
                        <h4>${audit.name}</h4>
                        <p class="text-muted">${audit.entity}</p>
                    </div>
                    <div class="audit-actions">
                        <button class="btn btn-sm btn-secondary" onclick="planningModule.editAudit('${audit.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="planningModule.deleteAudit('${audit.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="audit-details">
                    <div class="detail-row">
                        <span class="detail-label">Tipo:</span>
                        <span class="status-badge status-${audit.priority}">${audit.type}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Estado:</span>
                        <span class="status-badge status-${audit.status}">
                            ${this.getStatusText(audit.status)}
                        </span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Período:</span>
                        <span>${this.formatDateRange(audit.startDate, audit.endDate)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Auditor:</span>
                        <span>${audit.auditor}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Progreso:</span>
                        <div class="progress-container">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${audit.progress}%"></div>
                            </div>
                            <span class="progress-text">${audit.progress}%</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderTimeline() {
        const container = document.getElementById('auditTimeline');
        if (!container) return;

        const sortedAudits = [...this.audits].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

        container.innerHTML = sortedAudits.map(audit => `
            <div class="timeline-item">
                <div class="timeline-content">
                    <div class="timeline-header">
                        <h5>${audit.name}</h5>
                        <span class="status-badge status-${audit.status}">
                            ${this.getStatusText(audit.status)}
                        </span>
                    </div>
                    <p class="timeline-entity">${audit.entity}</p>
                    <div class="timeline-dates">
                        <i class="fas fa-calendar"></i>
                        <span>${this.formatDateRange(audit.startDate, audit.endDate)}</span>
                    </div>
                    <div class="timeline-auditor">
                        <i class="fas fa-user"></i>
                        <span>${audit.auditor}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    showNewAuditModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Nueva Auditoría</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="newAuditForm">
                            <div class="form-group">
                                <label class="form-label">Nombre de la Auditoría</label>
                                <input type="text" class="form-input" name="name" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Entidad</label>
                                <input type="text" class="form-input" name="entity" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Tipo de Auditoría</label>
                                <select class="form-select" name="type" required>
                                    <option value="">Seleccionar tipo</option>
                                    <option value="Financiera">Financiera</option>
                                    <option value="Operacional">Operacional</option>
                                    <option value="Administrativa">Administrativa</option>
                                    <option value="Tecnológica">Tecnológica</option>
                                    <option value="Ambiental">Ambiental</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Auditor Responsable</label>
                                <select class="form-select" name="auditor" required>
                                    <option value="">Seleccionar auditor</option>
                                    <option value="Juan Pérez">Juan Pérez</option>
                                    <option value="María García">María García</option>
                                    <option value="Carlos López">Carlos López</option>
                                    <option value="Ana Rodríguez">Ana Rodríguez</option>
                                </select>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Fecha de Inicio</label>
                                    <input type="date" class="form-input" name="startDate" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Fecha de Fin</label>
                                    <input type="date" class="form-input" name="endDate" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Prioridad</label>
                                <select class="form-select" name="priority" required>
                                    <option value="">Seleccionar prioridad</option>
                                    <option value="high">Alta</option>
                                    <option value="medium">Media</option>
                                    <option value="low">Baja</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Observaciones</label>
                                <textarea class="form-textarea" name="observations" rows="3"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="planningModule.saveAudit()">Crear Auditoría</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);

        // Set minimum date to today
        const startDateInput = document.querySelector('[name="startDate"]');
        const endDateInput = document.querySelector('[name="endDate"]');
        const today = new Date().toISOString().split('T')[0];
        startDateInput.min = today;
        
        startDateInput.addEventListener('change', () => {
            endDateInput.min = startDateInput.value;
        });
    }

    saveAudit() {
        const form = document.getElementById('newAuditForm');
        const formData = new FormData(form);
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        // Validate date logic
        const startDate = new Date(formData.get('startDate'));
        const endDate = new Date(formData.get('endDate'));
        
        if (startDate >= endDate) {
            auditApp.showNotification('La fecha de fin debe ser posterior a la fecha de inicio', 'error');
            return;
        }

        const newAudit = {
            id: this.generateAuditId(),
            name: formData.get('name').trim(),
            entity: formData.get('entity').trim(),
            type: formData.get('type'),
            startDate: formData.get('startDate'),
            endDate: formData.get('endDate'),
            auditor: formData.get('auditor'),
            priority: formData.get('priority'),
            status: 'pending',
            progress: 0,
            observations: formData.get('observations') || '',
            createdDate: new Date().toISOString(),
            lastModified: new Date().toISOString()
        };

        this.audits.unshift(newAudit);
        this.saveAuditsToStorage();
        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Auditoría creada exitosamente');
    }

    editAudit(auditId) {
        const audit = this.audits.find(a => a.id === auditId);
        if (!audit) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Editar Auditoría</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="editAuditForm">
                            <input type="hidden" name="id" value="${audit.id}">
                            <div class="form-group">
                                <label class="form-label">Nombre de la Auditoría</label>
                                <input type="text" class="form-input" name="name" value="${audit.name}" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Entidad</label>
                                <input type="text" class="form-input" name="entity" value="${audit.entity}" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Estado</label>
                                <select class="form-select" name="status" required>
                                    <option value="pending" ${audit.status === 'pending' ? 'selected' : ''}>Pendiente</option>
                                    <option value="active" ${audit.status === 'active' ? 'selected' : ''}>Activa</option>
                                    <option value="completed" ${audit.status === 'completed' ? 'selected' : ''}>Completada</option>
                                    <option value="suspended" ${audit.status === 'suspended' ? 'selected' : ''}>Suspendida</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Progreso (%)</label>
                                <input type="number" class="form-input" name="progress" value="${audit.progress}" min="0" max="100">
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="planningModule.updateAudit()">Actualizar</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
    }

    updateAudit() {
        const form = document.getElementById('editAuditForm');
        const formData = new FormData(form);
        const auditId = formData.get('id');
        
        const auditIndex = this.audits.findIndex(a => a.id === auditId);
        if (auditIndex === -1) return;

        const progress = parseInt(formData.get('progress'));
        if (progress < 0 || progress > 100) {
            auditApp.showNotification('El progreso debe estar entre 0 y 100%', 'error');
            return;
        }

        this.audits[auditIndex] = {
            ...this.audits[auditIndex],
            name: formData.get('name').trim(),
            entity: formData.get('entity').trim(),
            status: formData.get('status'),
            progress: progress,
            lastModified: new Date().toISOString()
        };

        this.saveAuditsToStorage();
        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Auditoría actualizada exitosamente');
    }

    deleteAudit(auditId) {
        if (!confirm('¿Está seguro de eliminar esta auditoría?')) return;

        const auditIndex = this.audits.findIndex(a => a.id === auditId);
        if (auditIndex !== -1) {
            const auditName = this.audits[auditIndex].name;
            this.audits.splice(auditIndex, 1);
            this.saveAuditsToStorage();
            this.loadData();
            auditApp.showNotification(`Auditoría "${auditName}" eliminada exitosamente`);
        }
    }

    // Utility methods
    generateAuditId() {
        const year = new Date().getFullYear();
        const count = this.audits.length + 1;
        return `AUD-${year}-${count.toString().padStart(3, '0')}`;
    }

    getStatusText(status) {
        const statusMap = {
            'pending': 'Pendiente',
            'active': 'Activa',
            'completed': 'Completada',
            'suspended': 'Suspendida'
        };
        return statusMap[status] || status;
    }

    formatDateRange(startDate, endDate) {
        const start = auditApp.formatDate(startDate);
        const end = auditApp.formatDate(endDate);
        return `${start} - ${end}`;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.planningModule = new PlanningModule();
});