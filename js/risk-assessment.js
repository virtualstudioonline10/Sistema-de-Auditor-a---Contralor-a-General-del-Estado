class RiskAssessmentModule {
    constructor() {
        this.risks = [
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
            },
            {
                id: 'RISK-003',
                description: 'Pérdida de información crítica',
                category: 'Tecnológico',
                probability: 3,
                impact: 4,
                level: 'medium',
                status: 'mitigated',
                owner: 'Sistemas de Información',
                mitigation: 'Sistema de respaldo automático implementado',
                lastUpdate: '2024-01-20'
            },
            {
                id: 'RISK-004',
                description: 'Incumplimiento de normativa ambiental',
                category: 'Cumplimiento',
                probability: 2,
                impact: 4,
                level: 'medium',
                status: 'monitored',
                owner: 'Unidad Ambiental',
                mitigation: 'Capacitación continua al personal',
                lastUpdate: '2024-01-18'
            },
            {
                id: 'RISK-005',
                description: 'Error en reportes financieros',
                category: 'Financiero',
                probability: 3,
                impact: 3,
                level: 'medium',
                status: 'active',
                owner: 'Contabilidad',
                mitigation: 'Revisión cruzada de reportes',
                lastUpdate: '2024-01-25'
            }
        ];
        this.riskChart = null;
        this.init();
    }

    init() {
        this.loadData();
    }

    loadData() {
        this.renderRiskMatrix();
        this.renderRisksTable();
        this.renderRiskChart();
    }

    renderRiskMatrix() {
        const container = document.getElementById('riskMatrix');
        if (!container) return;

        // Create matrix header
        const matrixHtml = `
            <div class="matrix-header">
                <div class="matrix-label-y">Probabilidad</div>
                <div class="matrix-grid">
                    <div class="matrix-labels-x">
                        <span>Muy Bajo</span>
                        <span>Bajo</span>
                        <span>Medio</span>
                        <span>Alto</span>
                        <span>Muy Alto</span>
                    </div>
                    <div class="matrix-content">
                        <div class="matrix-y-labels">
                            <span>5</span>
                            <span>4</span>
                            <span>3</span>
                            <span>2</span>
                            <span>1</span>
                        </div>
                        <div class="matrix-cells">
                            ${this.generateMatrixCells()}
                        </div>
                    </div>
                </div>
                <div class="matrix-label-x">Impacto</div>
            </div>
        `;

        container.innerHTML = matrixHtml;
        this.populateMatrixWithRisks();
    }

    generateMatrixCells() {
        let cells = '';
        for (let prob = 5; prob >= 1; prob--) {
            for (let imp = 1; imp <= 5; imp++) {
                const score = prob * imp;
                const riskLevel = this.calculateRiskLevel(score);
                cells += `
                    <div class="risk-cell risk-${riskLevel}" 
                         data-probability="${prob}" 
                         data-impact="${imp}"
                         onclick="riskModule.showMatrixRisks(${prob}, ${imp})">
                        <span class="cell-score">${score}</span>
                        <div class="cell-risks" id="cell-${prob}-${imp}"></div>
                    </div>
                `;
            }
        }
        return cells;
    }

    populateMatrixWithRisks() {
        // Clear all cells first
        document.querySelectorAll('.cell-risks').forEach(cell => {
            cell.innerHTML = '';
        });

        // Populate with risks
        this.risks.forEach(risk => {
            const cellId = `cell-${risk.probability}-${risk.impact}`;
            const cellElement = document.getElementById(cellId);
            if (cellElement) {
                const riskBadge = document.createElement('div');
                riskBadge.className = `matrix-risk-badge status-${risk.status}`;
                riskBadge.title = `${risk.id}: ${risk.description}`;
                riskBadge.textContent = risk.id.split('-')[1];
                cellElement.appendChild(riskBadge);
            }
        });
    }

    renderRisksTable() {
        const tbody = document.getElementById('risksTableBody');
        if (!tbody) return;

        tbody.innerHTML = this.risks.map(risk => `
            <tr class="risk-row" data-id="${risk.id}">
                <td><strong>${risk.id}</strong></td>
                <td>
                    <div class="risk-description">
                        ${risk.description}
                        <br>
                        <small class="text-muted">Responsable: ${risk.owner}</small>
                    </div>
                </td>
                <td>
                    <span class="category-badge">${risk.category}</span>
                </td>
                <td>
                    <div class="probability-display">
                        ${this.renderRatingStars(risk.probability)}
                        <span class="rating-number">(${risk.probability})</span>
                    </div>
                </td>
                <td>
                    <div class="impact-display">
                        ${this.renderRatingStars(risk.impact)}
                        <span class="rating-number">(${risk.impact})</span>
                    </div>
                </td>
                <td>
                    <span class="status-badge status-${risk.level}">
                        ${this.getRiskLevelText(risk.level)}
                    </span>
                </td>
                <td>
                    <span class="status-badge status-${risk.status}">
                        ${this.getStatusText(risk.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-secondary" onclick="riskModule.editRisk('${risk.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="riskModule.viewRiskDetails('${risk.id}')" title="Ver detalles">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="riskModule.deleteRisk('${risk.id}')" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    renderRiskChart() {
        const ctx = document.getElementById('riskChart');
        if (!ctx) return;

        if (this.riskChart) {
            this.riskChart.destroy();
        }

        const categories = [...new Set(this.risks.map(r => r.category))];
        const categoryData = categories.map(cat => {
            const categoryRisks = this.risks.filter(r => r.category === cat);
            return {
                category: cat,
                high: categoryRisks.filter(r => r.level === 'high').length,
                medium: categoryRisks.filter(r => r.level === 'medium').length,
                low: categoryRisks.filter(r => r.level === 'low').length
            };
        });

        this.riskChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: categories,
                datasets: [
                    {
                        label: 'Alto',
                        data: categoryData.map(d => d.high),
                        backgroundColor: '#e53e3e',
                        borderColor: '#c53030',
                        borderWidth: 1
                    },
                    {
                        label: 'Medio',
                        data: categoryData.map(d => d.medium),
                        backgroundColor: '#dd6b20',
                        borderColor: '#c05621',
                        borderWidth: 1
                    },
                    {
                        label: 'Bajo',
                        data: categoryData.map(d => d.low),
                        backgroundColor: '#38a169',
                        borderColor: '#2f855a',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        stacked: true,
                        title: {
                            display: true,
                            text: 'Categorías'
                        }
                    },
                    y: {
                        stacked: true,
                        title: {
                            display: true,
                            text: 'Cantidad de Riesgos'
                        },
                        beginAtZero: true
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: 'Distribución de Riesgos por Categoría y Nivel'
                    }
                }
            }
        });
    }

    showNewRiskModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Nuevo Riesgo</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="newRiskForm">
                            <div class="form-group">
                                <label class="form-label">Descripción del Riesgo</label>
                                <textarea class="form-textarea" name="description" rows="3" required></textarea>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Categoría</label>
                                <select class="form-select" name="category" required>
                                    <option value="">Seleccionar categoría</option>
                                    <option value="Financiero">Financiero</option>
                                    <option value="Operacional">Operacional</option>
                                    <option value="Tecnológico">Tecnológico</option>
                                    <option value="Cumplimiento">Cumplimiento</option>
                                    <option value="Reputacional">Reputacional</option>
                                    <option value="Estratégico">Estratégico</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Responsable/Propietario</label>
                                <input type="text" class="form-input" name="owner" required>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Probabilidad (1-5)</label>
                                    <div class="rating-input" data-rating="probability">
                                        ${this.renderRatingInput(3)}
                                    </div>
                                    <input type="hidden" name="probability" value="3">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Impacto (1-5)</label>
                                    <div class="rating-input" data-rating="impact">
                                        ${this.renderRatingInput(3)}
                                    </div>
                                    <input type="hidden" name="impact" value="3">
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Medidas de Mitigación</label>
                                <textarea class="form-textarea" name="mitigation" rows="3"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="riskModule.saveRisk()">Guardar Riesgo</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
        this.setupRatingInputs();
    }

    editRisk(riskId) {
        const risk = this.risks.find(r => r.id === riskId);
        if (!risk) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Editar Riesgo</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="editRiskForm">
                            <input type="hidden" name="id" value="${risk.id}">
                            <div class="form-group">
                                <label class="form-label">Estado</label>
                                <select class="form-select" name="status" required>
                                    <option value="active" ${risk.status === 'active' ? 'selected' : ''}>Activo</option>
                                    <option value="mitigated" ${risk.status === 'mitigated' ? 'selected' : ''}>Mitigado</option>
                                    <option value="monitored" ${risk.status === 'monitored' ? 'selected' : ''}>Monitoreado</option>
                                    <option value="closed" ${risk.status === 'closed' ? 'selected' : ''}>Cerrado</option>
                                </select>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Probabilidad (1-5)</label>
                                    <div class="rating-input" data-rating="probability">
                                        ${this.renderRatingInput(risk.probability)}
                                    </div>
                                    <input type="hidden" name="probability" value="${risk.probability}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Impacto (1-5)</label>
                                    <div class="rating-input" data-rating="impact">
                                        ${this.renderRatingInput(risk.impact)}
                                    </div>
                                    <input type="hidden" name="impact" value="${risk.impact}">
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Medidas de Mitigación</label>
                                <textarea class="form-textarea" name="mitigation" rows="3">${risk.mitigation}</textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="riskModule.updateRisk()">Actualizar</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
        this.setupRatingInputs();
    }

    viewRiskDetails(riskId) {
        const risk = this.risks.find(r => r.id === riskId);
        if (!risk) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Detalles del Riesgo</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="risk-details">
                            <div class="detail-section">
                                <h4>Información General</h4>
                                <div class="detail-grid">
                                    <div class="detail-item">
                                        <label>ID:</label>
                                        <span>${risk.id}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Categoría:</label>
                                        <span class="category-badge">${risk.category}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Responsable:</label>
                                        <span>${risk.owner}</span>
                                    </div>
                                    <div class="detail-item">
                                        <label>Estado:</label>
                                        <span class="status-badge status-${risk.status}">${this.getStatusText(risk.status)}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Descripción</h4>
                                <p>${risk.description}</p>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Evaluación</h4>
                                <div class="risk-evaluation">
                                    <div class="risk-metric">
                                        <label>Probabilidad:</label>
                                        <div class="metric-value">
                                            ${this.renderRatingStars(risk.probability)}
                                            <span>(${risk.probability}/5)</span>
                                        </div>
                                    </div>
                                    <div class="risk-metric">
                                        <label>Impacto:</label>
                                        <div class="metric-value">
                                            ${this.renderRatingStars(risk.impact)}
                                            <span>(${risk.impact}/5)</span>
                                        </div>
                                    </div>
                                    <div class="risk-metric">
                                        <label>Nivel de Riesgo:</label>
                                        <div class="metric-value">
                                            <span class="status-badge status-${risk.level}">${this.getRiskLevelText(risk.level)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Medidas de Mitigación</h4>
                                <p>${risk.mitigation || 'Sin medidas definidas'}</p>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Historial</h4>
                                <div class="detail-item">
                                    <label>Última Actualización:</label>
                                    <span>${auditApp.formatDate(risk.lastUpdate)}</span>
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

    showMatrixRisks(probability, impact) {
        const cellRisks = this.risks.filter(r => r.probability === probability && r.impact === impact);
        
        if (cellRisks.length === 0) {
            auditApp.showNotification('No hay riesgos en esta celda', 'info');
            return;
        }

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Riesgos - Probabilidad ${probability}, Impacto ${impact}</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="matrix-risks-list">
                            ${cellRisks.map(risk => `
                                <div class="matrix-risk-item">
                                    <div class="risk-header">
                                        <strong>${risk.id}</strong>
                                        <span class="status-badge status-${risk.status}">${this.getStatusText(risk.status)}</span>
                                    </div>
                                    <p>${risk.description}</p>
                                    <div class="risk-info">
                                        <span><strong>Categoría:</strong> ${risk.category}</span>
                                        <span><strong>Responsable:</strong> ${risk.owner}</span>
                                    </div>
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

        auditApp.showModal(modalHtml);
    }

    saveRisk() {
        const form = document.getElementById('newRiskForm');
        const formData = new FormData(form);
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const probability = parseInt(formData.get('probability'));
        const impact = parseInt(formData.get('impact'));

        const newRisk = {
            id: this.generateRiskId(),
            description: formData.get('description'),
            category: formData.get('category'),
            owner: formData.get('owner'),
            probability: probability,
            impact: impact,
            level: this.calculateRiskLevel(probability * impact),
            status: 'active',
            mitigation: formData.get('mitigation'),
            lastUpdate: new Date().toISOString().split('T')[0]
        };

        this.risks.unshift(newRisk);
        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Riesgo creado exitosamente');
    }

    updateRisk() {
        const form = document.getElementById('editRiskForm');
        const formData = new FormData(form);
        const riskId = formData.get('id');
        
        const riskIndex = this.risks.findIndex(r => r.id === riskId);
        if (riskIndex === -1) return;

        const probability = parseInt(formData.get('probability'));
        const impact = parseInt(formData.get('impact'));

        this.risks[riskIndex] = {
            ...this.risks[riskIndex],
            probability: probability,
            impact: impact,
            level: this.calculateRiskLevel(probability * impact),
            status: formData.get('status'),
            mitigation: formData.get('mitigation'),
            lastUpdate: new Date().toISOString().split('T')[0]
        };

        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Riesgo actualizado exitosamente');
    }

    deleteRisk(riskId) {
        if (!confirm('¿Está seguro de eliminar este riesgo?')) return;

        this.risks = this.risks.filter(r => r.id !== riskId);
        this.loadData();
        auditApp.showNotification('Riesgo eliminado exitosamente');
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
    generateRiskId() {
        const count = this.risks.length + 1;
        return `RISK-${count.toString().padStart(3, '0')}`;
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
            'active': 'Activo',
            'mitigated': 'Mitigado',
            'monitored': 'Monitoreado',
            'closed': 'Cerrado'
        };
        return statusMap[status] || status;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.riskModule = new RiskAssessmentModule();
});

