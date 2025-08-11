class CriticalAreasModule {
    constructor() {
        this.areas = [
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
            },
            {
                id: 'AREA-003',
                name: 'Recursos Humanos',
                process: 'Gestión de Personal',
                riskLevel: 'medium',
                impact: 3,
                probability: 4,
                score: 12,
                status: 'monitored',
                lastUpdate: '2024-01-20',
                description: 'Administración del personal y nómina'
            },
            {
                id: 'AREA-004',
                name: 'Inventarios',
                process: 'Control de Activos',
                riskLevel: 'medium',
                impact: 4,
                probability: 3,
                score: 12,
                status: 'monitored',
                lastUpdate: '2024-01-18',
                description: 'Gestión y control de bienes y activos'
            },
            {
                id: 'AREA-005',
                name: 'Sistemas de Información',
                process: 'Gestión de TI',
                riskLevel: 'low',
                impact: 2,
                probability: 3,
                score: 6,
                status: 'reviewed',
                lastUpdate: '2024-01-25',
                description: 'Seguridad y gestión de sistemas informáticos'
            }
        ];
        this.init();
    }

    init() {
        this.loadData();
    }

    loadData() {
        this.renderCriticalAreasTable();
    }

    renderCriticalAreasTable() {
        const tbody = document.getElementById('criticalAreasTableBody');
        if (!tbody) return;

        tbody.innerHTML = this.areas.map(area => `
            <tr class="area-row" data-id="${area.id}">
                <td>
                    <div class="area-info">
                        <strong>${area.name}</strong>
                        <br>
                        <small class="text-muted">${area.process}</small>
                    </div>
                </td>
                <td>
                    <span class="status-badge status-${area.riskLevel}">
                        ${this.getRiskLevelText(area.riskLevel)}
                    </span>
                </td>
                <td>
                    <div class="impact-indicator">
                        ${this.renderRatingStars(area.impact)}
                        <span class="rating-number">(${area.impact})</span>
                    </div>
                </td>
                <td>
                    <div class="probability-indicator">
                        ${this.renderRatingStars(area.probability)}
                        <span class="rating-number">(${area.probability})</span>
                    </div>
                </td>
                <td>
                    <div class="score-display ${this.getScoreClass(area.score)}">
                        ${area.score}
                    </div>
                </td>
                <td>
                    <span class="status-badge status-${area.status}">
                        ${this.getStatusText(area.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-secondary" onclick="criticalAreasModule.editArea('${area.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="criticalAreasModule.viewAreaDetails('${area.id}')" title="Ver detalles">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="criticalAreasModule.deleteArea('${area.id}')" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    showNewAreaModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Nueva Área Crítica</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="newAreaForm">
                            <div class="form-group">
                                <label class="form-label">Nombre del Área</label>
                                <input type="text" class="form-input" name="name" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Proceso</label>
                                <input type="text" class="form-input" name="process" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Descripción</label>
                                <textarea class="form-textarea" name="description" rows="3"></textarea>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Impacto (1-5)</label>
                                    <div class="rating-input" data-rating="impact">
                                        ${this.renderRatingInput(5)}
                                    </div>
                                    <input type="hidden" name="impact" value="3">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Probabilidad (1-5)</label>
                                    <div class="rating-input" data-rating="probability">
                                        ${this.renderRatingInput(5)}
                                    </div>
                                    <input type="hidden" name="probability" value="3">
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="criticalAreasModule.saveArea()">Guardar Área</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
        this.setupRatingInputs();
    }

    editArea(areaId) {
        const area = this.areas.find(a => a.id === areaId);
        if (!area) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Editar Área Crítica</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="editAreaForm">
                            <input type="hidden" name="id" value="${area.id}">
                            <div class="form-group">
                                <label class="form-label">Nombre del Área</label>
                                <input type="text" class="form-input" name="name" value="${area.name}" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Proceso</label>
                                <input type="text" class="form-input" name="process" value="${area.process}" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Estado</label>
                                <select class="form-select" name="status" required>
                                    <option value="active" ${area.status === 'active' ? 'selected' : ''}>Activa</option>
                                    <option value="monitored" ${area.status === 'monitored' ? 'selected' : ''}>Monitoreada</option>
                                    <option value="reviewed" ${area.status === 'reviewed' ? 'selected' : ''}>Revisada</option>
                                    <option value="closed" ${area.status === 'closed' ? 'selected' : ''}>Cerrada</option>
                                </select>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Impacto (1-5)</label>
                                    <div class="rating-input" data-rating="impact">
                                        ${this.renderRatingInput(area.impact)}
                                    </div>
                                    <input type="hidden" name="impact" value="${area.impact}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Probabilidad (1-5)</label>
                                    <div class="rating-input" data-rating="probability">
                                        ${this.renderRatingInput(area.probability)}
                                    </div>
                                    <input type="hidden" name="probability" value="${area.probability}">
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="criticalAreasModule.updateArea()">Actualizar</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
        this.setupRatingInputs();
    }

    viewAreaDetails(areaId) {
        const area = this.areas.find(a => a.id === areaId);
        if (!area) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Detalles del Área Crítica</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="area-details">
                            <div class="detail-section">
                                <h4>Información General</h4>
                                <div class="detail-grid">
                                    <div class="detail-item">
                                        <label>ID:</label>
                                        <span>${area.id}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Nombre:</label>
                                        <span>${area.name}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Proceso:</label>
                                        <span>${area.process}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Estado:</label>
                                        <span class="status-badge status-${area.status}">${this.getStatusText(area.status)}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Evaluación de Riesgo</h4>
                                <div class="risk-evaluation">
                                    <div class="risk-metric">
                                        <label>Impacto:</label>
                                        <div class="metric-value">
                                            ${this.renderRatingStars(area.impact)}
                                            <span>(${area.impact}/5)</span>
                                        </div>
                                    </div>
                                    <div class="risk-metric">
                                        <label>Probabilidad:</label>
                                        <div class="metric-value">
                                            ${this.renderRatingStars(area.probability)}
                                            <span>(${area.probability}/5)</span>
                                        </div>
                                    </div>
                                    <div class="risk-metric">
                                        <label>Puntuación Total:</label>
                                        <div class="metric-value">
                                            <span class="score-display ${this.getScoreClass(area.score)}">${area.score}</span>
                                        </div>
                                    </div>
                                    <div class="risk-metric">
                                        <label>Nivel de Riesgo:</label>
                                        <div class="metric-value">
                                            <span class="status-badge status-${area.riskLevel}">${this.getRiskLevelText(area.riskLevel)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Descripción</h4>
                                <p>${area.description || 'Sin descripción disponible'}</p>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Historial</h4>
                                <div class="detail-item">
                                    <label>Última Actualización:</label>
                                    <span>${auditApp.formatDate(area.lastUpdate)}</span>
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

        auditApp.showModal(modalHtml);
    }

    saveArea() {
        const form = document.getElementById('newAreaForm');
        const formData = new FormData(form);
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const impact = parseInt(formData.get('impact'));
        const probability = parseInt(formData.get('probability'));
        const score = impact * probability;

        const newArea = {
            id: this.generateAreaId(),
            name: formData.get('name'),
            process: formData.get('process'),
            description: formData.get('description'),
            impact: impact,
            probability: probability,
            score: score,
            riskLevel: this.calculateRiskLevel(score),
            status: 'active',
            lastUpdate: new Date().toISOString().split('T')[0]
        };

        this.areas.unshift(newArea);
        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Área crítica creada exitosamente');
    }

    updateArea() {
        const form = document.getElementById('editAreaForm');
        const formData = new FormData(form);
        const areaId = formData.get('id');
        
        const areaIndex = this.areas.findIndex(a => a.id === areaId);
        if (areaIndex === -1) return;

        const impact = parseInt(formData.get('impact'));
        const probability = parseInt(formData.get('probability'));
        const score = impact * probability;

        this.areas[areaIndex] = {
            ...this.areas[areaIndex],
            name: formData.get('name'),
            process: formData.get('process'),
            status: formData.get('status'),
            impact: impact,
            probability: probability,
            score: score,
            riskLevel: this.calculateRiskLevel(score),
            lastUpdate: new Date().toISOString().split('T')[0]
        };

        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Área crítica actualizada exitosamente');
    }

    deleteArea(areaId) {
        if (!confirm('¿Está seguro de eliminar esta área crítica?')) return;

        this.areas = this.areas.filter(a => a.id !== areaId);
        this.loadData();
        auditApp.showNotification('Área crítica eliminada exitosamente');
    }

    // Rating system
    setupRatingInputs() {
        document.querySelectorAll('.rating-input').forEach(container => {
            const ratingType = container.dataset.rating;
            const hiddenInput = document.querySelector(`input[name="${ratingType}"]`);
            
            container.querySelectorAll('.rating-star').forEach((star, index) => {
                star.addEventListener('click', () => {
                    const value = index + 1;
                    hiddenInput.value = value;
                    
                    // Update visual state
                    container.querySelectorAll('.rating-star').forEach((s, i) => {
                        s.classList.toggle('active', i < value);
                    });
                });
            });
        });
    }

    renderRatingInput(currentValue = 3) {
        return Array.from({length: 5}, (_, i) => {
            const isActive = i < currentValue ? 'active' : '';
            return `<i class="fas fa-star rating-star ${isActive}"></i>`;
        }).join('');
    }

    renderRatingStars(value) {
        return Array.from({length: 5}, (_, i) => {
            const starClass = i < value ? 'fas fa-star text-warning' : 'far fa-star text-muted';
            return `<i class="${starClass}"></i>`;
        }).join('');
    }

    // Utility methods
    generateAreaId() {
        const count = this.areas.length + 1;
        return `AREA-${count.toString().padStart(3, '0')}`;
    }

    calculateRiskLevel(score) {
        if (score >= 16) return 'high';
        if (score >= 9) return 'medium';
        return 'low';
    }

    getRiskLevelText(level) {
        const levelMap = {
            'high': 'Alto',
            'medium': 'Medio',
            'low': 'Bajo'
        };
        return levelMap[level] || level;
    }

    getStatusText(status) {
        const statusMap = {
            'active': 'Activa',
            'monitored': 'Monitoreada',
            'reviewed': 'Revisada',
            'closed': 'Cerrada'
        };
        return statusMap[status] || status;
    }

    getScoreClass(score) {
        if (score >= 16) return 'score-high';
        if (score >= 9) return 'score-medium';
        return 'score-low';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.criticalAreasModule = new CriticalAreasModule();
});

