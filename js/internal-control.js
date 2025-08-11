class InternalControlModule {
    constructor() {
        this.controls = [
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
            },
            {
                id: 'CTRL-003',
                name: 'Segregación de Funciones',
                process: 'Contrataciones',
                type: 'Preventivo',
                effectiveness: 78,
                lastEvaluation: '2024-01-10',
                status: 'needs_improvement',
                component: 'Ambiente de Control',
                description: 'Separación entre quien autoriza y quien ejecuta',
                frequency: 'Continua'
            },
            {
                id: 'CTRL-004',
                name: 'Backup de Sistemas',
                process: 'Tecnología',
                type: 'Preventivo',
                effectiveness: 95,
                lastEvaluation: '2024-01-25',
                status: 'effective',
                component: 'Información y Comunicación',
                description: 'Respaldo automático diario de información crítica',
                frequency: 'Diaria'
            },
            {
                id: 'CTRL-005',
                name: 'Supervisión Directa',
                process: 'Recursos Humanos',
                type: 'Detectivo',
                effectiveness: 70,
                lastEvaluation: '2024-01-18',
                status: 'needs_improvement',
                component: 'Monitoreo',
                description: 'Supervisión directa de actividades del personal',
                frequency: 'Semanal'
            }
        ];

        this.cosoComponents = [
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

        this.controlChart = null;
        this.init();
    }

    init() {
        this.loadData();
    }

    loadData() {
        this.renderCosoComponents();
        this.renderControlsTable();
        this.renderControlChart();
    }

    renderCosoComponents() {
        const container = document.getElementById('cosoComponents');
        if (!container) return;

        container.innerHTML = this.cosoComponents.map(component => `
            <div class="coso-component">
                <h4>${component.name}</h4>
                <div class="coso-score ${this.getScoreClass(component.score)}">${component.score}%</div>
                <div class="coso-info">
                    <small>${component.controls} controles evaluados</small>
                </div>
                <div class="coso-status">
                    <span class="status-badge status-${component.status}">
                        ${this.getComponentStatusText(component.status)}
                    </span>
                </div>
            </div>
        `).join('');
    }

    renderControlsTable() {
        const tbody = document.getElementById('controlsTableBody');
        if (!tbody) return;

        tbody.innerHTML = this.controls.map(control => `
            <tr class="control-row" data-id="${control.id}">
                <td>
                    <div class="control-info">
                        <strong>${control.name}</strong>
                        <br>
                        <small class="text-muted">${control.description}</small>
                    </div>
                </td>
                <td>${control.process}</td>
                <td>
                    <span class="type-badge type-${control.type.toLowerCase()}">
                        ${control.type}
                    </span>
                </td>
                <td>
                    <div class="effectiveness-display">
                        <div class="effectiveness-bar">
                            <div class="effectiveness-fill ${this.getEffectivenessClass(control.effectiveness)}" 
                                 style="width: ${control.effectiveness}%"></div>
                        </div>
                        <span class="effectiveness-text">${control.effectiveness}%</span>
                    </div>
                </td>
                <td>${auditApp.formatDate(control.lastEvaluation)}</td>
                <td>
                    <span class="status-badge status-${control.status}">
                        ${this.getControlStatusText(control.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-secondary" onclick="controlModule.editControl('${control.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="controlModule.evaluateControl('${control.id}')" title="Evaluar">
                            <i class="fas fa-chart-line"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="controlModule.deleteControl('${control.id}')" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    renderControlChart() {
        const ctx = document.getElementById('controlChart');
        if (!ctx) return;

        if (this.controlChart) {
            this.controlChart.destroy();
        }

        const effectivenessRanges = {
            'Excelente (90-100%)': this.controls.filter(c => c.effectiveness >= 90).length,
            'Bueno (80-89%)': this.controls.filter(c => c.effectiveness >= 80 && c.effectiveness < 90).length,
            'Aceptable (70-79%)': this.controls.filter(c => c.effectiveness >= 70 && c.effectiveness < 80).length,
            'Deficiente (<70%)': this.controls.filter(c => c.effectiveness < 70).length
        };

        this.controlChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(effectivenessRanges),
                datasets: [{
                    data: Object.values(effectivenessRanges),
                    backgroundColor: [
                        '#38a169',
                        '#4299e1',
                        '#dd6b20',
                        '#e53e3e'
                    ],
                    borderColor: [
                        '#2f855a',
                        '#3182ce',
                        '#c05621',
                        '#c53030'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom'
                    },
                    title: {
                        display: true,
                        text: 'Efectividad de Controles'
                    }
                }
            }
        });
    }

    showNewControlModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Nuevo Control</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="newControlForm">
                            <div class="form-group">
                                <label class="form-label">Nombre del Control</label>
                                <input type="text" class="form-input" name="name" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Proceso</label>
                                <input type="text" class="form-input" name="process" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Tipo de Control</label>
                                <select class="form-select" name="type" required>
                                    <option value="">Seleccionar tipo</option>
                                    <option value="Preventivo">Preventivo</option>
                                    <option value="Detectivo">Detectivo</option>
                                    <option value="Correctivo">Correctivo</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Componente COSO</label>
                                <select class="form-select" name="component" required>
                                    <option value="">Seleccionar componente</option>
                                    <option value="Ambiente de Control">Ambiente de Control</option>
                                    <option value="Evaluación de Riesgos">Evaluación de Riesgos</option>
                                    <option value="Actividades de Control">Actividades de Control</option>
                                    <option value="Información y Comunicación">Información y Comunicación</option>
                                    <option value="Monitoreo">Monitoreo</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Frecuencia</label>
                                <select class="form-select" name="frequency" required>
                                    <option value="">Seleccionar frecuencia</option>
                                    <option value="Continua">Continua</option>
                                    <option value="Diaria">Diaria</option>
                                    <option value="Semanal">Semanal</option>
                                    <option value="Mensual">Mensual</option>
                                    <option value="Trimestral">Trimestral</option>
                                    <option value="Anual">Anual</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Descripción</label>
                                <textarea class="form-textarea" name="description" rows="3"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="controlModule.saveControl()">Guardar Control</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
    }

    editControl(controlId) {
        const control = this.controls.find(c => c.id === controlId);
        if (!control) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Editar Control</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="editControlForm">
                            <input type="hidden" name="id" value="${control.id}">
                            <div class="form-group">
                                <label class="form-label">Nombre del Control</label>
                                <input type="text" class="form-input" name="name" value="${control.name}" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Estado</label>
                                <select class="form-select" name="status" required>
                                    <option value="effective" ${control.status === 'effective' ? 'selected' : ''}>Efectivo</option>
                                    <option value="needs_improvement" ${control.status === 'needs_improvement' ? 'selected' : ''}>Necesita Mejora</option>
                                    <option value="ineffective" ${control.status === 'ineffective' ? 'selected' : ''}>Inefectivo</option>
                                    <option value="not_tested" ${control.status === 'not_tested' ? 'selected' : ''}>No Evaluado</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Efectividad (%)</label>
                                <input type="number" class="form-input" name="effectiveness" value="${control.effectiveness}" min="0" max="100" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Descripción</label>
                                <textarea class="form-textarea" name="description" rows="3">${control.description}</textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="controlModule.updateControl()">Actualizar</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
    }

    evaluateControl(controlId) {
        const control = this.controls.find(c => c.id === controlId);
        if (!control) return;

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Evaluar Control: ${control.name}</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <form id="evaluateControlForm">
                            <input type="hidden" name="id" value="${control.id}">
                            
                            <div class="evaluation-section">
                                <h4>Criterios de Evaluación</h4>
                                
                                <div class="form-group">
                                    <label class="form-label">Diseño del Control (1-5)</label>
                                    <div class="rating-input" data-rating="design">
                                        ${this.renderRatingInput(4)}
                                    </div>
                                    <input type="hidden" name="design" value="4">
                                    <small class="form-help">¿El control está bien diseñado para mitigar el riesgo?</small>
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label">Implementación (1-5)</label>
                                    <div class="rating-input" data-rating="implementation">
                                        ${this.renderRatingInput(4)}
                                    </div>
                                    <input type="hidden" name="implementation" value="4">
                                    <small class="form-help">¿El control se ejecuta según lo diseñado?</small>
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label">Oportunidad (1-5)</label>
                                    <div class="rating-input" data-rating="timing">
                                        ${this.renderRatingInput(4)}
                                    </div>
                                    <input type="hidden" name="timing" value="4">
                                    <small class="form-help">¿El control se ejecuta en el momento adecuado?</small>
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label">Evidencia (1-5)</label>
                                    <div class="rating-input" data-rating="evidence">
                                        ${this.renderRatingInput(4)}
                                    </div>
                                    <input type="hidden" name="evidence" value="4">
                                    <small class="form-help">¿Existe evidencia adecuada de la operación del control?</small>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Observaciones</label>
                                <textarea class="form-textarea" name="observations" rows="4" placeholder="Detalle las observaciones de la evaluación..."></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Recomendaciones</label>
                                <textarea class="form-textarea" name="recommendations" rows="3" placeholder="Recomendaciones para mejorar el control..."></textarea>
                            </div>
                        </form>
                        
                        <div class="evaluation-summary" id="evaluationSummary">
                            <h4>Resumen de Evaluación</h4>
                            <div class="summary-item">
                                <span>Puntuación Total:</span>
                                <span id="totalScore">16/20</span>
                            </div>
                            <div class="summary-item">
                                <span>Efectividad:</span>
                                <span id="effectivenessScore">80%</span>
                            </div>
                            <div class="summary-item">
                                <span>Estado Sugerido:</span>
                                <span id="suggestedStatus" class="status-badge">Efectivo</span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cancelar</button>
                        <button class="btn btn-primary" onclick="controlModule.saveEvaluation()">Guardar Evaluación</button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
        this.setupRatingInputs();
        this.setupEvaluationCalculation();
    }

    setupEvaluationCalculation() {
        const updateSummary = () => {
            const design = parseInt(document.querySelector('[name="design"]').value || 4);
            const implementation = parseInt(document.querySelector('[name="implementation"]').value || 4);
            const timing = parseInt(document.querySelector('[name="timing"]').value || 4);
            const evidence = parseInt(document.querySelector('[name="evidence"]').value || 4);
            
            const totalScore = design + implementation + timing + evidence;
            const effectiveness = Math.round((totalScore / 20) * 100);
            
            document.getElementById('totalScore').textContent = `${totalScore}/20`;
            document.getElementById('effectivenessScore').textContent = `${effectiveness}%`;
            
            let status, statusClass;
            if (effectiveness >= 85) {
                status = 'Efectivo';
                statusClass = 'status-effective';
            } else if (effectiveness >= 70) {
                status = 'Necesita Mejora';
                statusClass = 'status-needs_improvement';
            } else {
                status = 'Inefectivo';
                statusClass = 'status-ineffective';
            }
            
            const statusElement = document.getElementById('suggestedStatus');
            statusElement.textContent = status;
            statusElement.className = `status-badge ${statusClass}`;
        };

        // Update summary when ratings change
        document.querySelectorAll('.rating-star').forEach(star => {
            star.addEventListener('click', updateSummary);
        });
    }

    saveControl() {
        const form = document.getElementById('newControlForm');
        const formData = new FormData(form);
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const newControl = {
            id: this.generateControlId(),
            name: formData.get('name'),
            process: formData.get('process'),
            type: formData.get('type'),
            component: formData.get('component'),
            frequency: formData.get('frequency'),
            description: formData.get('description'),
            effectiveness: 0,
            status: 'not_tested',
            lastEvaluation: null
        };

        this.controls.unshift(newControl);
        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Control creado exitosamente');
    }

    updateControl() {
        const form = document.getElementById('editControlForm');
        const formData = new FormData(form);
        const controlId = formData.get('id');
        
        const controlIndex = this.controls.findIndex(c => c.id === controlId);
        if (controlIndex === -1) return;

        this.controls[controlIndex] = {
            ...this.controls[controlIndex],
            name: formData.get('name'),
            status: formData.get('status'),
            effectiveness: parseInt(formData.get('effectiveness')),
            description: formData.get('description'),
            lastEvaluation: new Date().toISOString().split('T')[0]
        };

        this.updateCosoComponents();
        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Control actualizado exitosamente');
    }

    saveEvaluation() {
        const form = document.getElementById('evaluateControlForm');
        const formData = new FormData(form);
        const controlId = formData.get('id');
        
        const controlIndex = this.controls.findIndex(c => c.id === controlId);
        if (controlIndex === -1) return;

        const design = parseInt(formData.get('design'));
        const implementation = parseInt(formData.get('implementation'));
        const timing = parseInt(formData.get('timing'));
        const evidence = parseInt(formData.get('evidence'));
        
        const totalScore = design + implementation + timing + evidence;
        const effectiveness = Math.round((totalScore / 20) * 100);
        
        let status;
        if (effectiveness >= 85) {
            status = 'effective';
        } else if (effectiveness >= 70) {
            status = 'needs_improvement';
        } else {
            status = 'ineffective';
        }

        this.controls[controlIndex] = {
            ...this.controls[controlIndex],
            effectiveness: effectiveness,
            status: status,
            lastEvaluation: new Date().toISOString().split('T')[0],
            evaluation: {
                design: design,
                implementation: implementation,
                timing: timing,
                evidence: evidence,
                totalScore: totalScore,
                observations: formData.get('observations'),
                recommendations: formData.get('recommendations')
            }
        };

        this.updateCosoComponents();
        this.loadData();
        auditApp.closeModal();
        auditApp.showNotification('Evaluación guardada exitosamente');
    }

    deleteControl(controlId) {
        if (!confirm('¿Está seguro de eliminar este control?')) return;

        this.controls = this.controls.filter(c => c.id !== controlId);
        this.updateCosoComponents();
        this.loadData();
        auditApp.showNotification('Control eliminado exitosamente');
    }

    updateCosoComponents() {
        this.cosoComponents.forEach(component => {
            const componentControls = this.controls.filter(c => c.component === component.name);
            if (componentControls.length > 0) {
                const avgEffectiveness = componentControls.reduce((sum, control) => sum + control.effectiveness, 0) / componentControls.length;
                component.score = Math.round(avgEffectiveness);
                component.controls = componentControls.length;
                
                if (component.score >= 85) {
                    component.status = 'excellent';
                } else if (component.score >= 70) {
                    component.status = 'good';
                } else {
                    component.status = 'needs_improvement';
                }
            }
        });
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

    // Utility methods
    generateControlId() {
        const count = this.controls.length + 1;
        return `CTRL-${count.toString().padStart(3, '0')}`;
    }

    getScoreClass(score) {
        if (score >= 85) return 'score-excellent';
        if (score >= 70) return 'score-good';
        return 'score-needs-improvement';
    }

    getComponentStatusText(status) {
        const statusMap = {
            'excellent': 'Excelente',
            'good': 'Bueno',
            'needs_improvement': 'Necesita Mejora'
        };
        return statusMap[status] || status;
    }

    getControlStatusText(status) {
        const statusMap = {
            'effective': 'Efectivo',
            'needs_improvement': 'Necesita Mejora',
            'ineffective': 'Inefectivo',
            'not_tested': 'No Evaluado'
        };
        return statusMap[status] || status;
    }

    getEffectivenessClass(effectiveness) {
        if (effectiveness >= 85) return 'effectiveness-excellent';
        if (effectiveness >= 70) return 'effectiveness-good';
        return 'effectiveness-poor';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.controlModule = new InternalControlModule();
});

