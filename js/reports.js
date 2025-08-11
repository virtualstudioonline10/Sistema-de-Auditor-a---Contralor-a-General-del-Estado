class ReportsModule {
    constructor() {
        this.init();
    }

    init() {
        // Module initialization
    }

    generateReport(reportType) {
        switch (reportType) {
            case 'planning':
                this.generatePlanningReport();
                break;
            case 'critical-areas':
                this.generateCriticalAreasReport();
                break;
            case 'risk-assessment':
                this.generateRiskAssessmentReport();
                break;
            case 'internal-control':
                this.generateInternalControlReport();
                break;
            default:
                auditApp.showNotification('Tipo de informe no reconocido', 'error');
        }
    }

    generatePlanningReport() {
        const reportData = {
            title: 'Informe de Planificación de Auditoría',
            date: new Date().toLocaleDateString('es-BO'),
            audits: window.planningModule?.audits || [],
            summary: {
                total: window.planningModule?.audits.length || 0,
                active: window.planningModule?.audits.filter(a => a.status === 'active').length || 0,
                completed: window.planningModule?.audits.filter(a => a.status === 'completed').length || 0,
                pending: window.planningModule?.audits.filter(a => a.status === 'pending').length || 0
            }
        };

        this.showReportPreview(reportData, 'planning');
    }

    generateCriticalAreasReport() {
        const reportData = {
            title: 'Matriz de Determinación de Áreas Críticas',
            date: new Date().toLocaleDateString('es-BO'),
            areas: window.criticalAreasModule?.areas || [],
            summary: {
                total: window.criticalAreasModule?.areas.length || 0,
                high: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'high').length || 0,
                medium: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'medium').length || 0,
                low: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'low').length || 0
            }
        };

        this.showReportPreview(reportData, 'critical-areas');
    }

    generateRiskAssessmentReport() {
        const reportData = {
            title: 'Evaluación de Riesgos y Control Interno',
            date: new Date().toLocaleDateString('es-BO'),
            risks: window.riskModule?.risks || [],
            summary: {
                total: window.riskModule?.risks.length || 0,
                high: window.riskModule?.risks.filter(r => r.level === 'high').length || 0,
                medium: window.riskModule?.risks.filter(r => r.level === 'medium').length || 0,
                low: window.riskModule?.risks.filter(r => r.level === 'low').length || 0
            }
        };

        this.showReportPreview(reportData, 'risk-assessment');
    }

    generateInternalControlReport() {
        const reportData = {
            title: 'Evaluación del Sistema de Control Interno',
            date: new Date().toLocaleDateString('es-BO'),
            controls: window.controlModule?.controls || [],
            cosoComponents: window.controlModule?.cosoComponents || [],
            summary: {
                total: window.controlModule?.controls.length || 0,
                effective: window.controlModule?.controls.filter(c => c.status === 'effective').length || 0,
                needsImprovement: window.controlModule?.controls.filter(c => c.status === 'needs_improvement').length || 0,
                ineffective: window.controlModule?.controls.filter(c => c.status === 'ineffective').length || 0
            }
        };

        this.showReportPreview(reportData, 'internal-control');
    }

    showReportPreview(reportData, reportType) {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal report-modal">
                    <div class="modal-header">
                        <h3 class="modal-title">Vista Previa del Informe</h3>
                        <button class="close-btn" onclick="auditApp.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-content">
                        <div class="report-preview" id="reportPreview">
                            ${this.generateReportHTML(reportData, reportType)}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="auditApp.closeModal()">Cerrar</button>
                        <button class="btn btn-info" onclick="reportsModule.printReport()">
                            <i class="fas fa-print"></i> Imprimir
                        </button>
                        <button class="btn btn-success" onclick="reportsModule.downloadExcel('${reportType}')">
                            <i class="fas fa-file-excel"></i> Descargar Excel
                        </button>
                        <button class="btn btn-primary" onclick="reportsModule.downloadReport('${reportType}')">
                            <i class="fas fa-download"></i> Descargar PDF
                        </button>
                    </div>
                </div>
            </div>
        `;

        auditApp.showModal(modalHtml);
    }

    generateReportHTML(data, type) {
        const companyData = auditApp.companyData;
        const auditorData = auditApp.auditorData;
        
        const header = `
            <div class="report-header">
                <div class="report-logo">
                    <i class="fas fa-shield-alt"></i>
                </div>
                <div class="report-title-section">
                    <h1>CONTRALORÍA GENERAL DEL ESTADO</h1>
                    <h2>ESTADO PLURINACIONAL DE BOLIVIA</h2>
                    <h3>${data.title}</h3>
                </div>
                <div class="report-date">
                    <strong>Fecha:</strong> ${data.date}
                </div>
            </div>
            
            <div class="report-entity-info">
                <div class="entity-section">
                    <h4>ENTIDAD AUDITADA</h4>
                    <div class="entity-details">
                        <p><strong>Nombre:</strong> ${companyData.name}</p>
                        <p><strong>RUC/NIT:</strong> ${companyData.ruc}</p>
                        <p><strong>Dirección:</strong> ${companyData.address}</p>
                        <p><strong>Representante Legal:</strong> ${companyData.representativeName}</p>
                        <p><strong>Cargo:</strong> ${companyData.representativeTitle}</p>
                    </div>
                </div>
                <div class="auditor-section">
                    <h4>EQUIPO DE AUDITORÍA</h4>
                    <div class="auditor-details">
                        <p><strong>Auditor Responsable:</strong> ${auditorData.name}</p>
                        <p><strong>Cargo:</strong> ${auditorData.title}</p>
                        <p><strong>Licencia:</strong> ${auditorData.license}</p>
                        <p><strong>Supervisor:</strong> ${auditorData.supervisor}</p>
                        <p><strong>Cargo Supervisor:</strong> ${auditorData.supervisorTitle}</p>
                    </div>
                </div>
            </div>
            <hr class="report-divider">
        `;

        let content = '';
        switch (type) {
            case 'planning':
                content = this.generatePlanningContent(data);
                break;
            case 'critical-areas':
                content = this.generateCriticalAreasContent(data);
                break;
            case 'risk-assessment':
                content = this.generateRiskAssessmentContent(data);
                break;
            case 'internal-control':
                content = this.generateInternalControlContent(data);
                break;
        }

        const footer = `
            <div class="report-footer">
                <div class="signature-section">
                    <div class="signature">
                        <div class="signature-line"></div>
                        <p><strong>Auditor Responsable</strong></p>
                        <p>${auditorData.name}</p>
                        <p>${auditorData.title}</p>
                    </div>
                    <div class="signature">
                        <div class="signature-line"></div>
                        <p><strong>Supervisor</strong></p>
                        <p>${auditorData.supervisor}</p>
                        <p>${auditorData.supervisorTitle}</p>
                    </div>
                </div>
                <div class="entity-signature">
                    <div class="signature">
                        <div class="signature-line"></div>
                        <p><strong>Representante Legal</strong></p>
                        <p>${companyData.representativeName}</p>
                        <p>${companyData.representativeTitle}</p>
                    </div>
                </div>
                <div class="report-metadata">
                    <p><strong>Generado:</strong> ${new Date().toLocaleString('es-BO')}</p>
                    <p><strong>Sistema:</strong> Auditoría CGE v1.0</p>
                </div>
            </div>
        `;

        return header + content + footer;
    }

    generatePlanningContent(data) {
        return `
            <div class="report-section">
                <h3>RESUMEN EJECUTIVO</h3>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="summary-label">Total de Auditorías Planificadas:</span>
                        <span class="summary-value">${data.summary.total}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Auditorías Activas:</span>
                        <span class="summary-value">${data.summary.active}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Auditorías Completadas:</span>
                        <span class="summary-value">${data.summary.completed}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Auditorías Pendientes:</span>
                        <span class="summary-value">${data.summary.pending}</span>
                    </div>
                </div>
            </div>

            <div class="report-section">
                <h3>PLAN ANUAL DE AUDITORÍAS</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Auditoría</th>
                            <th>Entidad</th>
                            <th>Tipo</th>
                            <th>Período</th>
                            <th>Auditor</th>
                            <th>Estado</th>
                            <th>Progreso</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.audits.map(audit => `
                            <tr>
                                <td>${audit.id}</td>
                                <td>${audit.name}</td>
                                <td>${audit.entity}</td>
                                <td>${audit.type}</td>
                                <td>${auditApp.formatDate(audit.startDate)} - ${auditApp.formatDate(audit.endDate)}</td>
                                <td>${audit.auditor}</td>
                                <td>${this.getStatusText(audit.status)}</td>
                                <td>${audit.progress}%</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="report-section">
                <h3>CRONOGRAMA DE EJECUCIÓN</h3>
                <p>El cronograma de auditorías ha sido elaborado considerando los recursos disponibles, 
                la materialidad de las entidades y los riesgos identificados. Se prevé la ejecución 
                de ${data.summary.total} auditorías durante el período fiscal.</p>
            </div>
        `;
    }

    generateCriticalAreasContent(data) {
        return `
            <div class="report-section">
                <h3>RESUMEN EJECUTIVO</h3>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="summary-label">Total de Áreas Evaluadas:</span>
                        <span class="summary-value">${data.summary.total}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Riesgo Alto:</span>
                        <span class="summary-value">${data.summary.high}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Riesgo Medio:</span>
                        <span class="summary-value">${data.summary.medium}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Riesgo Bajo:</span>
                        <span class="summary-value">${data.summary.low}</span>
                    </div>
                </div>
            </div>

            <div class="report-section">
                <h3>MATRIZ DE ÁREAS CRÍTICAS</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Área/Proceso</th>
                            <th>Proceso</th>
                            <th>Impacto</th>
                            <th>Probabilidad</th>
                            <th>Puntuación</th>
                            <th>Nivel de Riesgo</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.areas.map(area => `
                            <tr>
                                <td>${area.id}</td>
                                <td>${area.name}</td>
                                <td>${area.process}</td>
                                <td>${area.impact}</td>
                                <td>${area.probability}</td>
                                <td>${area.score}</td>
                                <td>${this.getRiskLevelText(area.riskLevel)}</td>
                                <td>${this.getAreaStatusText(area.status)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="report-section">
                <h3>METODOLOGÍA</h3>
                <p>La determinación de áreas críticas se realizó mediante la evaluación de dos factores principales:</p>
                <ul>
                    <li><strong>Impacto:</strong> Nivel de efecto que podría tener una deficiencia en el área (escala 1-5)</li>
                    <li><strong>Probabilidad:</strong> Posibilidad de que ocurra una deficiencia (escala 1-5)</li>
                </ul>
                <p>La puntuación total se calcula multiplicando Impacto × Probabilidad, clasificando las áreas como:</p>
                <ul>
                    <li><strong>Riesgo Alto:</strong> Puntuación 16-25</li>
                    <li><strong>Riesgo Medio:</strong> Puntuación 9-15</li>
                    <li><strong>Riesgo Bajo:</strong> Puntuación 1-8</li>
                </ul>
            </div>
        `;
    }

    generateRiskAssessmentContent(data) {
        return `
            <div class="report-section">
                <h3>RESUMEN EJECUTIVO</h3>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="summary-label">Total de Riesgos Identificados:</span>
                        <span class="summary-value">${data.summary.total}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Riesgo Alto:</span>
                        <span class="summary-value">${data.summary.high}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Riesgo Medio:</span>
                        <span class="summary-value">${data.summary.medium}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Riesgo Bajo:</span>
                        <span class="summary-value">${data.summary.low}</span>
                    </div>
                </div>
            </div>

            <div class="report-section">
                <h3>REGISTRO DE RIESGOS</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Descripción</th>
                            <th>Categoría</th>
                            <th>Probabilidad</th>
                            <th>Impacto</th>
                            <th>Nivel</th>
                            <th>Propietario</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.risks.map(risk => `
                            <tr>
                                <td>${risk.id}</td>
                                <td>${risk.description}</td>
                                <td>${risk.category}</td>
                                <td>${risk.probability}</td>
                                <td>${risk.impact}</td>
                                <td>${this.getRiskLevelText(risk.level)}</td>
                                <td>${risk.owner}</td>
                                <td>${this.getRiskStatusText(risk.status)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="report-section">
                <h3>ANÁLISIS DE RIESGOS</h3>
                <p>Los riesgos han sido evaluados según la metodología establecida por la Contraloría General del Estado, 
                considerando tanto la probabilidad de ocurrencia como el impacto potencial en los objetivos institucionales.</p>
                
                <h4>Riesgos de Alta Prioridad</h4>
                ${data.risks.filter(r => r.level === 'high').map(risk => `
                    <div class="risk-detail">
                        <strong>${risk.id}:</strong> ${risk.description}
                        <br><strong>Mitigación:</strong> ${risk.mitigation}
                    </div>
                `).join('')}
            </div>
        `;
    }

    generateInternalControlContent(data) {
        const avgEffectiveness = data.controls.length > 0 
            ? Math.round(data.controls.reduce((sum, c) => sum + c.effectiveness, 0) / data.controls.length)
            : 0;

        return `
            <div class="report-section">
                <h3>RESUMEN EJECUTIVO</h3>
                <div class="summary-grid">
                    <div class="summary-item">
                        <span class="summary-label">Total de Controles Evaluados:</span>
                        <span class="summary-value">${data.summary.total}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Controles Efectivos:</span>
                        <span class="summary-value">${data.summary.effective}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Necesitan Mejora:</span>
                        <span class="summary-value">${data.summary.needsImprovement}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Efectividad Promedio:</span>
                        <span class="summary-value">${avgEffectiveness}%</span>
                    </div>
                </div>
            </div>

            <div class="report-section">
                <h3>EVALUACIÓN POR COMPONENTE COSO</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Componente</th>
                            <th>Puntuación</th>
                            <th>Controles Evaluados</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.cosoComponents.map(component => `
                            <tr>
                                <td>${component.name}</td>
                                <td>${component.score}%</td>
                                <td>${component.controls}</td>
                                <td>${this.getComponentStatusText(component.status)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="report-section">
                <h3>DETALLE DE CONTROLES</h3>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Control</th>
                            <th>Proceso</th>
                            <th>Tipo</th>
                            <th>Efectividad</th>
                            <th>Estado</th>
                            <th>Última Evaluación</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.controls.map(control => `
                            <tr>
                                <td>${control.id}</td>
                                <td>${control.name}</td>
                                <td>${control.process}</td>
                                <td>${control.type}</td>
                                <td>${control.effectiveness}%</td>
                                <td>${this.getControlStatusText(control.status)}</td>
                                <td>${control.lastEvaluation ? auditApp.formatDate(control.lastEvaluation) : 'N/A'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="report-section">
                <h3>CONCLUSIONES Y RECOMENDACIONES</h3>
                <p>El sistema de control interno presenta una efectividad promedio del ${avgEffectiveness}%, 
                lo cual indica un nivel ${avgEffectiveness >= 85 ? 'excelente' : avgEffectiveness >= 70 ? 'bueno' : 'deficiente'} 
                de control.</p>
                
                <h4>Recomendaciones Principales:</h4>
                <ul>
                    ${data.summary.needsImprovement > 0 ? '<li>Fortalecer los controles que requieren mejora</li>' : ''}
                    ${data.summary.ineffective > 0 ? '<li>Rediseñar los controles inefectivos identificados</li>' : ''}
                    <li>Implementar un programa de monitoreo continuo</li>
                    <li>Capacitar al personal responsable de los controles</li>
                </ul>
            </div>
        `;
    }

    printReport() {
        const reportContent = document.getElementById('reportPreview').innerHTML;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Informe de Auditoría</title>
                <style>
                    ${this.getPrintStyles()}
                </style>
            </head>
            <body>
                ${reportContent}
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    downloadReport(reportType) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        // Get report data
        let reportData;
        switch (reportType) {
            case 'planning':
                reportData = {
                    title: 'Informe de Planificación de Auditoría',
                    date: new Date().toLocaleDateString('es-BO'),
                    audits: window.planningModule?.audits || [],
                    summary: {
                        total: window.planningModule?.audits.length || 0,
                        active: window.planningModule?.audits.filter(a => a.status === 'active').length || 0,
                        completed: window.planningModule?.audits.filter(a => a.status === 'completed').length || 0,
                        pending: window.planningModule?.audits.filter(a => a.status === 'pending').length || 0
                    }
                };
                break;
            case 'critical-areas':
                reportData = {
                    title: 'Matriz de Determinación de Áreas Críticas',
                    date: new Date().toLocaleDateString('es-BO'),
                    areas: window.criticalAreasModule?.areas || [],
                    summary: {
                        total: window.criticalAreasModule?.areas.length || 0,
                        high: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'high').length || 0,
                        medium: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'medium').length || 0,
                        low: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'low').length || 0
                    }
                };
                break;
            case 'risk-assessment':
                reportData = {
                    title: 'Evaluación de Riesgos y Control Interno',
                    date: new Date().toLocaleDateString('es-BO'),
                    risks: window.riskModule?.risks || [],
                    summary: {
                        total: window.riskModule?.risks.length || 0,
                        high: window.riskModule?.risks.filter(r => r.level === 'high').length || 0,
                        medium: window.riskModule?.risks.filter(r => r.level === 'medium').length || 0,
                        low: window.riskModule?.risks.filter(r => r.level === 'low').length || 0
                    }
                };
                break;
            case 'internal-control':
                reportData = {
                    title: 'Evaluación del Sistema de Control Interno',
                    date: new Date().toLocaleDateString('es-BO'),
                    controls: window.controlModule?.controls || [],
                    cosoComponents: window.controlModule?.cosoComponents || [],
                    summary: {
                        total: window.controlModule?.controls.length || 0,
                        effective: window.controlModule?.controls.filter(c => c.status === 'effective').length || 0,
                        needsImprovement: window.controlModule?.controls.filter(c => c.status === 'needs_improvement').length || 0,
                        ineffective: window.controlModule?.controls.filter(c => c.status === 'ineffective').length || 0
                    }
                };
                break;
            default:
                auditApp.showNotification('Tipo de informe no reconocido', 'error');
                return;
        }

        this.generatePDF(pdf, reportData, reportType);
    }

    generatePDF(pdf, data, type) {
        const pageWidth = pdf.internal.pageSize.width;
        const pageHeight = pdf.internal.pageSize.height;
        let yPosition = 20;
        let currentPage = 1;

        // Set initial font
        pdf.setFont('helvetica', 'normal');
        
        // Header with logo area and official styling
        this.addProfessionalHeader(pdf, data, yPosition, pageWidth);
        yPosition = 60;

        // Add watermark
        this.addWatermark(pdf, pageWidth, pageHeight);

        // Entity and auditor information section
        yPosition = this.addEntityAuditorInfo(pdf, yPosition, pageWidth);
        yPosition += 15;

        // Executive summary with professional formatting
        yPosition = this.addProfessionalSummary(pdf, data, yPosition, pageWidth);
        yPosition += 15;

        // Table of contents
        yPosition = this.addTableOfContents(pdf, type, yPosition);
        yPosition += 20;

        // Content based on report type with professional formatting
        switch (type) {
            case 'planning':
                yPosition = this.addProfessionalPlanningContent(pdf, data, yPosition, pageWidth, pageHeight);
                break;
            case 'critical-areas':
                yPosition = this.addProfessionalCriticalAreasContent(pdf, data, yPosition, pageWidth, pageHeight);
                break;
            case 'risk-assessment':
                yPosition = this.addProfessionalRiskAssessmentContent(pdf, data, yPosition, pageWidth, pageHeight);
                break;
            case 'internal-control':
                yPosition = this.addProfessionalInternalControlContent(pdf, data, yPosition, pageWidth, pageHeight);
                break;
        }

        // Add conclusions and recommendations
        yPosition = this.addConclusionsAndRecommendations(pdf, data, type, yPosition, pageWidth, pageHeight);

        // Professional footer with signatures
        this.addProfessionalFooter(pdf, pageWidth, pageHeight);

        // Add page numbers to all pages
        this.addPageNumbers(pdf);

        // Save the PDF
        const fileName = `${type}-${new Date().toISOString().slice(0, 10)}.pdf`;
        pdf.save(fileName);
        auditApp.showNotification('Informe PDF profesional descargado exitosamente');
    }

    addProfessionalHeader(pdf, data, yPosition, pageWidth) {
        // Header background
        pdf.setFillColor(26, 54, 93); // Dark blue
        pdf.rect(0, 0, pageWidth, 50, 'F');
        
        // Logo area (simulated)
        pdf.setFillColor(255, 255, 255);
        pdf.circle(25, 25, 15, 'F');
        pdf.setFontSize(20);
        pdf.setTextColor(26, 54, 93);
        pdf.text('CGE', 25, 28, { align: 'center' });
        
        // Main header text
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(18);
        pdf.text('CONTRALORÍA GENERAL DEL ESTADO', pageWidth/2, 15, { align: 'center' });
        
        pdf.setFontSize(14);
        pdf.text('ESTADO PLURINACIONAL DE BOLIVIA', pageWidth/2, 25, { align: 'center' });
        
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(data.title.toUpperCase(), pageWidth/2, 35, { align: 'center' });
        
        // Date in header
        pdf.setFontSize(10);
        pdf.text(`Fecha: ${data.date}`, pageWidth - 20, 45, { align: 'right' });
        
        // Reset text color for content
        pdf.setTextColor(0, 0, 0);
    }

    addWatermark(pdf, pageWidth, pageHeight) {
        pdf.saveGraphicsState();
        pdf.setGState(new pdf.GState({ opacity: 0.1 }));
        pdf.setTextColor(100, 100, 100);
        pdf.setFontSize(50);
        pdf.text('CONTRALORÍA GENERAL DEL ESTADO', pageWidth/2, pageHeight/2, {
            angle: -45,
            align: 'center'
        });
        pdf.restoreGraphicsState();
    }

    addEntityAuditorInfo(pdf, yPosition, pageWidth) {
        const companyData = auditApp.companyData;
        const auditorData = auditApp.auditorData;
        
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
        pdf.text('I. INFORMACIÓN GENERAL', 25, yPosition);
        yPosition += 15;
        
        // Create two-column layout
        const leftColumn = 25;
        const rightColumn = pageWidth/2 + 10;
        
        // Entity information box
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.5);
        pdf.rect(leftColumn - 5, yPosition - 5, (pageWidth/2 - 15), 55);
        
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.text('ENTIDAD AUDITADA', leftColumn, yPosition);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        yPosition += 8;
        
        const entityInfo = [
            `Razón Social: ${companyData.name}`,
            `RUC/NIT: ${companyData.ruc}`,
            `Dirección: ${companyData.address}`,
            `Teléfono: ${companyData.phone}`,
            `Email: ${companyData.email}`,
            `Representante Legal: ${companyData.representativeName}`,
            `Cargo: ${companyData.representativeTitle}`
        ];
        
        entityInfo.forEach(info => {
            pdf.text(info, leftColumn, yPosition);
            yPosition += 5;
        });
        
        // Reset yPosition for auditor info
        yPosition -= 35;
        
        // Auditor information box
        pdf.rect(rightColumn - 5, yPosition - 5, (pageWidth/2 - 15), 55);
        
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.text('EQUIPO DE AUDITORÍA', rightColumn, yPosition);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        yPosition += 8;
        
        const auditorInfo = [
            `Auditor Responsable: ${auditorData.name}`,
            `Cargo: ${auditorData.title}`,
            `Matrícula Profesional: ${auditorData.license}`,
            `Email: ${auditorData.email}`,
            `Teléfono: ${auditorData.phone}`,
            `Supervisor: ${auditorData.supervisor}`,
            `Cargo Supervisor: ${auditorData.supervisorTitle}`
        ];
        
        let tempY = yPosition;
        auditorInfo.forEach(info => {
            pdf.text(info, rightColumn, tempY);
            tempY += 5;
        });
        
        return yPosition + 40;
    }

    addProfessionalSummary(pdf, data, yPosition, pageWidth) {
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
        pdf.text('II. RESUMEN EJECUTIVO', 25, yPosition);
        yPosition += 15;
        
        // Summary box
        pdf.setDrawColor(200, 200, 200);
        pdf.rect(25, yPosition - 5, pageWidth - 50, 35);
        
        // Create summary grid
        const summaryItems = Object.entries(data.summary);
        const itemsPerRow = 2;
        const cellWidth = (pageWidth - 60) / itemsPerRow;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        
        summaryItems.forEach((item, index) => {
            const row = Math.floor(index / itemsPerRow);
            const col = index % itemsPerRow;
            const x = 30 + (col * cellWidth);
            const y = yPosition + (row * 8) + 5;
            
            const label = this.getSummaryLabel(item[0]);
            const value = item[1];
            
            pdf.setFont('helvetica', 'normal');
            pdf.text(`${label}:`, x, y);
            pdf.setFont('helvetica', 'bold');
            pdf.text(value.toString(), x + cellWidth - 20, y);
        });
        
        return yPosition + 40;
    }

    addTableOfContents(pdf, reportType, yPosition) {
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, 170, 8, 'F');
        pdf.text('III. ÍNDICE DE CONTENIDOS', 25, yPosition);
        yPosition += 15;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        
        const tocItems = this.getTableOfContentsItems(reportType);
        tocItems.forEach((item, index) => {
            pdf.text(`${index + 1}. ${item.title}`, 30, yPosition);
            pdf.text(`Página ${item.page}`, 160, yPosition);
            yPosition += 6;
        });
        
        return yPosition;
    }

    getTableOfContentsItems(reportType) {
        const commonItems = [
            { title: 'Información General', page: '1' },
            { title: 'Resumen Ejecutivo', page: '1' },
            { title: 'Índice de Contenidos', page: '1' }
        ];
        
        switch (reportType) {
            case 'planning':
                return [...commonItems,
                    { title: 'Plan Anual de Auditorías', page: '2' },
                    { title: 'Cronograma de Ejecución', page: '3' },
                    { title: 'Análisis de Recursos', page: '4' },
                    { title: 'Conclusiones y Recomendaciones', page: '5' }
                ];
            case 'critical-areas':
                return [...commonItems,
                    { title: 'Metodología de Evaluación', page: '2' },
                    { title: 'Matriz de Áreas Críticas', page: '2' },
                    { title: 'Análisis de Resultados', page: '3' },
                    { title: 'Conclusiones y Recomendaciones', page: '4' }
                ];
            case 'risk-assessment':
                return [...commonItems,
                    { title: 'Marco Metodológico', page: '2' },
                    { title: 'Registro de Riesgos', page: '2' },
                    { title: 'Matriz de Riesgos', page: '3' },
                    { title: 'Plan de Tratamiento', page: '4' },
                    { title: 'Conclusiones y Recomendaciones', page: '5' }
                ];
            case 'internal-control':
                return [...commonItems,
                    { title: 'Marco COSO', page: '2' },
                    { title: 'Evaluación por Componentes', page: '2' },
                    { title: 'Detalle de Controles', page: '3' },
                    { title: 'Análisis de Efectividad', page: '4' },
                    { title: 'Conclusiones y Recomendaciones', page: '5' }
                ];
            default:
                return commonItems;
        }
    }

    addProfessionalPlanningContent(pdf, data, yPosition, pageWidth, pageHeight) {
        // Check if new page is needed
        if (yPosition > pageHeight - 60) {
            pdf.addPage();
            yPosition = 30;
        }
        
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
        pdf.text('IV. PLAN ANUAL DE AUDITORÍAS', 25, yPosition);
        yPosition += 20;
        
        // Methodology subsection
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.1 Metodología de Planificación', 25, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        const methodologyText = [
            'La planificación anual de auditorías se fundamenta en:',
            '• Evaluación de riesgos institucionales',
            '• Materialidad de las operaciones',
            '• Recursos disponibles del equipo auditor',
            '• Cumplimiento de normativa vigente',
            '• Solicitudes específicas de la administración'
        ];
        
        methodologyText.forEach(text => {
            pdf.text(text, 30, yPosition);
            yPosition += 6;
        });
        
        yPosition += 10;
        
        // Professional table for audits
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.2 Detalle de Auditorías Programadas', 25, yPosition);
        yPosition += 15;
        
        // Table headers with professional styling
        const tableStartY = yPosition;
        const headers = ['ID', 'Auditoría', 'Entidad', 'Tipo', 'Período', 'Auditor', 'Estado', 'Avance'];
        const colWidths = [15, 45, 35, 20, 25, 25, 18, 15];
        let xPos = 25;
        
        // Header background
        pdf.setFillColor(26, 54, 93);
        pdf.rect(25, yPosition - 2, 198, 8, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8);
        
        headers.forEach((header, index) => {
            pdf.text(header, xPos + 2, yPosition + 3);
            xPos += colWidths[index];
        });
        
        yPosition += 8;
        pdf.setTextColor(0, 0, 0);
        
        // Table content with alternating row colors
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        
        data.audits.forEach((audit, index) => {
            if (yPosition > pageHeight - 30) {
                pdf.addPage();
                yPosition = 30;
            }
            
            // Alternating row background
            if (index % 2 === 0) {
                pdf.setFillColor(248, 249, 250);
                pdf.rect(25, yPosition - 1, 198, 6, 'F');
            }
            
            xPos = 25;
            const rowData = [
                audit.id,
                audit.name.length > 25 ? audit.name.substring(0, 22) + '...' : audit.name,
                audit.entity.length > 20 ? audit.entity.substring(0, 17) + '...' : audit.entity,
                audit.type,
                `${auditApp.formatDate(audit.startDate)} - ${auditApp.formatDate(audit.endDate)}`,
                audit.auditor,
                this.getStatusText(audit.status),
                `${audit.progress}%`
            ];
            
            rowData.forEach((data, colIndex) => {
                pdf.text(data.toString(), xPos + 2, yPosition + 3);
                xPos += colWidths[colIndex];
            });
            
            yPosition += 6;
        });
        
        // Table borders
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.1);
        pdf.rect(25, tableStartY - 2, 198, yPosition - tableStartY + 2);
        
        // Vertical lines
        xPos = 25;
        headers.forEach((_, index) => {
            if (index > 0) {
                pdf.line(xPos, tableStartY - 2, xPos, yPosition);
            }
            xPos += colWidths[index];
        });
        
        return yPosition + 10;
    }

    addProfessionalCriticalAreasContent(pdf, data, yPosition, pageWidth, pageHeight) {
        // Check if new page is needed
        if (yPosition > pageHeight - 60) {
            pdf.addPage();
            yPosition = 30;
        }
        
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
        pdf.text('IV. MATRIZ DE ÁREAS CRÍTICAS', 25, yPosition);
        yPosition += 20;
        
        // Methodology subsection
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.1 Marco Metodológico', 25, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        const methodologyText = [
            'La determinación de áreas críticas se realizó aplicando la siguiente metodología:',
            '',
            '• Evaluación del IMPACTO: Nivel de efecto que podría tener una deficiencia',
            '  en el área evaluada (escala de 1 a 5)',
            '• Evaluación de la PROBABILIDAD: Posibilidad de ocurrencia de una',
            '  deficiencia o irregularidad (escala de 1 a 5)',
            '• Cálculo de RIESGO: Impacto × Probabilidad',
            '',
            'Clasificación de riesgos:',
            '• RIESGO ALTO: Puntuación 16-25 (requiere atención inmediata)',
            '• RIESGO MEDIO: Puntuación 9-15 (requiere monitoreo)',
            '• RIESGO BAJO: Puntuación 1-8 (seguimiento rutinario)'
        ];
        
        methodologyText.forEach(text => {
            if (text === '') {
                yPosition += 3;
            } else {
                pdf.text(text, 30, yPosition);
                yPosition += 5;
            }
        });
        
        yPosition += 15;
        
        // Professional table for critical areas
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.2 Matriz de Evaluación', 25, yPosition);
        yPosition += 15;
        
        // Table with professional styling
        const tableStartY = yPosition;
        const headers = ['ID', 'Área/Proceso', 'Descripción', 'I', 'P', 'R', 'Nivel', 'Estado'];
        const colWidths = [12, 40, 60, 8, 8, 8, 18, 18];
        let xPos = 25;
        
        // Header background
        pdf.setFillColor(26, 54, 93);
        pdf.rect(25, yPosition - 2, 172, 8, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7);
        
        headers.forEach((header, index) => {
            const text = header === 'I' ? 'Imp' : header === 'P' ? 'Prob' : header === 'R' ? 'Rsg' : header;
            pdf.text(text, xPos + 1, yPosition + 3);
            xPos += colWidths[index];
        });
        
        yPosition += 8;
        pdf.setTextColor(0, 0, 0);
        
        // Table content with risk-based color coding
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        
        data.areas.forEach((area, index) => {
            if (yPosition > pageHeight - 30) {
                pdf.addPage();
                yPosition = 30;
            }
            
            // Risk-based row coloring
            let fillColor;
            switch (area.riskLevel) {
                case 'high':
                    fillColor = [255, 230, 230];
                    break;
                case 'medium':
                    fillColor = [255, 255, 230];
                    break;
                case 'low':
                    fillColor = [230, 255, 230];
                    break;
                default:
                    fillColor = index % 2 === 0 ? [248, 249, 250] : [255, 255, 255];
            }
            
            pdf.setFillColor(...fillColor);
            pdf.rect(25, yPosition - 1, 172, 8, 'F');
            
            xPos = 25;
            const rowData = [
                area.id,
                area.name.length > 20 ? area.name.substring(0, 17) + '...' : area.name,
                area.description ? (area.description.length > 35 ? area.description.substring(0, 32) + '...' : area.description) : 'N/A',
                area.impact.toString(),
                area.probability.toString(),
                area.score.toString(),
                this.getRiskLevelText(area.riskLevel),
                this.getAreaStatusText(area.status)
            ];
            
            rowData.forEach((data, colIndex) => {
                pdf.text(data.toString(), xPos + 1, yPosition + 4);
                xPos += colWidths[colIndex];
            });
            
            yPosition += 8;
        });
        
        // Table borders
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.1);
        pdf.rect(25, tableStartY - 2, 172, yPosition - tableStartY + 2);
        
        // Vertical lines
        xPos = 25;
        headers.forEach((_, index) => {
            if (index > 0) {
                pdf.line(xPos, tableStartY - 2, xPos, yPosition);
            }
            xPos += colWidths[index];
        });
        
        return yPosition + 10;
    }

    addProfessionalRiskAssessmentContent(pdf, data, yPosition, pageWidth, pageHeight) {
        // Check if new page is needed
        if (yPosition > pageHeight - 60) {
            pdf.addPage();
            yPosition = 30;
        }
        
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
        pdf.text('IV. EVALUACIÓN DE RIESGOS', 25, yPosition);
        yPosition += 20;
        
        // Risk framework
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.1 Marco de Gestión de Riesgos', 25, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        const frameworkText = [
            'La evaluación de riesgos se realizó conforme a:',
            '• Normas de Auditoría Gubernamental (NAG)',
            '• Metodología de la Contraloría General del Estado',
            '• Estándares Internacionales de Auditoría del Sector Público',
            '',
            'Categorías de riesgo evaluadas:',
            '• Riesgos Financieros: Afectan la integridad financiera',
            '• Riesgos Operacionales: Impactan procesos y operaciones',
            '• Riesgos de Cumplimiento: Relacionados con normativa',
            '• Riesgos Tecnológicos: Asociados a sistemas de información',
            '• Riesgos Reputacionales: Afectan la imagen institucional'
        ];
        
        frameworkText.forEach(text => {
            if (text === '') {
                yPosition += 3;
            } else {
                pdf.text(text, 30, yPosition);
                yPosition += 5;
            }
        });
        
        yPosition += 15;
        
        // Risk register table
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.2 Registro de Riesgos Identificados', 25, yPosition);
        yPosition += 15;
        
        // Professional risk table
        const tableStartY = yPosition;
        const headers = ['ID', 'Descripción del Riesgo', 'Cat', 'P', 'I', 'R', 'Propietario', 'Estado'];
        const colWidths = [12, 50, 15, 8, 8, 8, 30, 15];
        let xPos = 25;
        
        // Header with professional styling
        pdf.setFillColor(26, 54, 93);
        pdf.rect(25, yPosition - 2, 146, 8, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7);
        
        headers.forEach((header, index) => {
            const text = header === 'Cat' ? 'Cat' : header === 'P' ? 'Prob' : header === 'I' ? 'Imp' : header === 'R' ? 'Niv' : header;
            pdf.text(text, xPos + 1, yPosition + 3);
            xPos += colWidths[index];
        });
        
        yPosition += 8;
        pdf.setTextColor(0, 0, 0);
        
        // Risk data with color coding
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        
        data.risks.forEach((risk, index) => {
            if (yPosition > pageHeight - 30) {
                pdf.addPage();
                yPosition = 30;
            }
            
            // Risk level color coding
            let fillColor;
            switch (risk.level) {
                case 'high':
                    fillColor = [255, 230, 230];
                    break;
                case 'medium':
                    fillColor = [255, 255, 230];
                    break;
                case 'low':
                    fillColor = [230, 255, 230];
                    break;
                default:
                    fillColor = index % 2 === 0 ? [248, 249, 250] : [255, 255, 255];
            }
            
            pdf.setFillColor(...fillColor);
            pdf.rect(25, yPosition - 1, 146, 10, 'F');
            
            xPos = 25;
            const rowData = [
                risk.id,
                risk.description.length > 30 ? risk.description.substring(0, 27) + '...' : risk.description,
                risk.category.substring(0, 8),
                risk.probability.toString(),
                risk.impact.toString(),
                this.getRiskLevelText(risk.level).substring(0, 5),
                risk.owner.length > 18 ? risk.owner.substring(0, 15) + '...' : risk.owner,
                this.getRiskStatusText(risk.status).substring(0, 8)
            ];
            
            rowData.forEach((data, colIndex) => {
                if (colIndex === 1) { // Description - allow multi-line
                    const splitText = pdf.splitTextToSize(data.toString(), colWidths[colIndex] - 2);
                    pdf.text(splitText, xPos + 1, yPosition + 3);
                } else {
                    pdf.text(data.toString(), xPos + 1, yPosition + 4);
                }
                xPos += colWidths[colIndex];
            });
            
            yPosition += 10;
        });
        
        // Table borders
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.1);
        pdf.rect(25, tableStartY - 2, 146, yPosition - tableStartY + 2);
        
        return yPosition + 10;
    }

    addProfessionalInternalControlContent(pdf, data, yPosition, pageWidth, pageHeight) {
        // Check if new page is needed
        if (yPosition > pageHeight - 60) {
            pdf.addPage();
            yPosition = 30;
        }
        
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
        pdf.text('IV. EVALUACIÓN DEL SISTEMA DE CONTROL INTERNO', 25, yPosition);
        yPosition += 20;
        
        // COSO Framework
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.1 Marco COSO de Control Interno', 25, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        const cosoText = [
            'La evaluación se basó en el Marco COSO (Committee of Sponsoring Organizations)',
            'que establece cinco componentes interrelacionados:',
            '',
            '1. Ambiente de Control: Establece el tono de la organización',
            '2. Evaluación de Riesgos: Identificación y análisis de riesgos',
            '3. Actividades de Control: Políticas y procedimientos',
            '4. Información y Comunicación: Sistemas de información',
            '5. Actividades de Monitoreo: Supervisión del sistema'
        ];
        
        cosoText.forEach(text => {
            if (text === '') {
                yPosition += 3;
            } else {
                pdf.text(text, 30, yPosition);
                yPosition += 5;
            }
        });
        
        yPosition += 10;
        
        // COSO Components evaluation table
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.2 Evaluación por Componente COSO', 25, yPosition);
        yPosition += 15;
        
        const cosoTableStartY = yPosition;
        const cosoHeaders = ['Componente', 'Puntuación', 'Controles', 'Estado', 'Observaciones'];
        const cosoColWidths = [45, 20, 20, 20, 40];
        let xPos = 25;
        
        // COSO table header
        pdf.setFillColor(26, 54, 93);
        pdf.rect(25, yPosition - 2, 145, 8, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8);
        
        cosoHeaders.forEach((header, index) => {
            pdf.text(header, xPos + 1, yPosition + 3);
            xPos += cosoColWidths[index];
        });
        
        yPosition += 8;
        pdf.setTextColor(0, 0, 0);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        
        // COSO components data
        data.cosoComponents.forEach((component, index) => {
            if (yPosition > pageHeight - 30) {
                pdf.addPage();
                yPosition = 30;
            }
            
            // Score-based color coding
            let fillColor;
            if (component.score >= 85) fillColor = [230, 255, 230];
            else if (component.score >= 70) fillColor = [255, 255, 230];
            else fillColor = [255, 230, 230];
            
            pdf.setFillColor(...fillColor);
            pdf.rect(25, yPosition - 1, 145, 8, 'F');
            
            xPos = 25;
            const cosoRowData = [
                component.name,
                `${component.score}%`,
                component.controls.toString(),
                this.getComponentStatusText(component.status),
                component.score >= 85 ? 'Satisfactorio' : component.score >= 70 ? 'Aceptable' : 'Requiere mejora'
            ];
            
            cosoRowData.forEach((data, colIndex) => {
                pdf.text(data.toString(), xPos + 1, yPosition + 4);
                xPos += cosoColWidths[colIndex];
            });
            
            yPosition += 8;
        });
        
        // COSO table borders
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.1);
        pdf.rect(25, cosoTableStartY - 2, 145, yPosition - cosoTableStartY + 2);
        
        yPosition += 15;
        
        // Controls detail
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('4.3 Detalle de Controles Evaluados', 25, yPosition);
        yPosition += 15;
        
        // Controls table
        const controlsTableStartY = yPosition;
        const controlsHeaders = ['ID', 'Control', 'Proceso', 'Tipo', 'Efect.', 'Estado'];
        const controlsColWidths = [15, 50, 30, 20, 15, 20];
        xPos = 25;
        
        // Controls table header
        pdf.setFillColor(26, 54, 93);
        pdf.rect(25, yPosition - 2, 150, 8, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8);
        
        controlsHeaders.forEach((header, index) => {
            pdf.text(header, xPos + 1, yPosition + 3);
            xPos += controlsColWidths[index];
        });
        
        yPosition += 8;
        pdf.setTextColor(0, 0, 0);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7);
        
        // Controls data
        data.controls.forEach((control, index) => {
            if (yPosition > pageHeight - 30) {
                pdf.addPage();
                yPosition = 30;
            }
            
            // Effectiveness-based color coding
            let fillColor;
            if (control.effectiveness >= 85) fillColor = [230, 255, 230];
            else if (control.effectiveness >= 70) fillColor = [255, 255, 230];
            else fillColor = [255, 230, 230];
            
            pdf.setFillColor(...fillColor);
            pdf.rect(25, yPosition - 1, 150, 8, 'F');
            
            xPos = 25;
            const controlsRowData = [
                control.id,
                control.name.length > 30 ? control.name.substring(0, 27) + '...' : control.name,
                control.process.length > 18 ? control.process.substring(0, 15) + '...' : control.process,
                control.type.substring(0, 12),
                `${control.effectiveness}%`,
                this.getControlStatusText(control.status).substring(0, 12)
            ];
            
            controlsRowData.forEach((data, colIndex) => {
                pdf.text(data.toString(), xPos + 1, yPosition + 4);
                xPos += controlsColWidths[colIndex];
            });
            
            yPosition += 8;
        });
        
        // Controls table borders
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.1);
        pdf.rect(25, controlsTableStartY - 2, 150, yPosition - controlsTableStartY + 2);
        
        return yPosition + 10;
    }

    addConclusionsAndRecommendations(pdf, data, type, yPosition, pageWidth, pageHeight) {
        // Check if new page is needed
        if (yPosition > pageHeight - 100) {
            pdf.addPage();
            yPosition = 30;
        }
        
        // Section title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setFillColor(240, 240, 240);
        pdf.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
        pdf.text('V. CONCLUSIONES Y RECOMENDACIONES', 25, yPosition);
        yPosition += 20;
        
        // Conclusions
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('5.1 Conclusiones', 25, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        
        const conclusions = this.getSpecificConclusions(data, type);
        conclusions.forEach((conclusion, index) => {
            pdf.text(`${index + 1}. ${conclusion}`, 30, yPosition);
            yPosition += 8;
            if (yPosition > pageHeight - 30) {
                pdf.addPage();
                yPosition = 30;
            }
        });
        
        yPosition += 10;
        
        // Recommendations
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('5.2 Recomendaciones', 25, yPosition);
        yPosition += 10;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        
        const recommendations = this.getSpecificRecommendations(data, type);
        recommendations.forEach((recommendation, index) => {
            const lines = pdf.splitTextToSize(`${index + 1}. ${recommendation}`, pageWidth - 60);
            lines.forEach(line => {
                pdf.text(line, 30, yPosition);
                yPosition += 6;
                if (yPosition > pageHeight - 30) {
                    pdf.addPage();
                    yPosition = 30;
                }
            });
            yPosition += 4;
        });
        
        return yPosition;
    }

    getSpecificConclusions(data, type) {
        switch (type) {
            case 'planning':
                return [
                    `Se ha establecido un plan anual que contempla ${data.summary.total} auditorías, de las cuales ${data.summary.active} se encuentran en ejecución.`,
                    'La planificación considera criterios de materialidad, riesgo y recursos disponibles.',
                    'El cronograma propuesto es factible considerando la capacidad del equipo auditor.',
                    'Se ha priorizado las entidades con mayor exposición al riesgo.'
                ];
            case 'critical-areas':
                return [
                    `Se identificaron ${data.summary.total} áreas para evaluación, de las cuales ${data.summary.high} presentan riesgo alto.`,
                    'Las áreas críticas identificadas requieren atención prioritaria en los procesos de auditoría.',
                    'La metodología aplicada permite una evaluación objetiva del nivel de riesgo.',
                    'Es necesario implementar controles adicionales en las áreas de mayor riesgo.'
                ];
            case 'risk-assessment':
                return [
                    `Se identificaron ${data.summary.total} riesgos, clasificados en ${data.summary.high} de alto nivel, ${data.summary.medium} de nivel medio y ${data.summary.low} de bajo nivel.`,
                    'Los riesgos de alto nivel requieren tratamiento inmediato.',
                    'Se evidencia la necesidad de fortalecer los mecanismos de gestión de riesgos.',
                    'La entidad debe desarrollar un plan de tratamiento de riesgos formal.'
                ];
            case 'internal-control':
                const avgEffectiveness = data.controls.length > 0 
                    ? Math.round(data.controls.reduce((sum, c) => sum + c.effectiveness, 0) / data.controls.length)
                    : 0;
                return [
                    `El sistema de control interno presenta una efectividad promedio del ${avgEffectiveness}%.`,
                    `De ${data.summary.total} controles evaluados, ${data.summary.effective} son efectivos.`,
                    'Se requiere fortalecer los controles que presentan deficiencias.',
                    'La implementación de controles preventivos debe ser priorizada.'
                ];
            default:
                return ['Análisis completado según metodología establecida.'];
        }
    }

    getSpecificRecommendations(data, type) {
        switch (type) {
            case 'planning':
                return [
                    'Asegurar la asignación de recursos necesarios para la ejecución del plan anual de auditorías.',
                    'Implementar un sistema de seguimiento del avance de las auditorías programadas.',
                    'Capacitar al personal auditor en las nuevas metodologías y normativas vigentes.',
                    'Establecer mecanismos de comunicación efectiva con las entidades auditadas.',
                    'Revisar periódicamente la planificación para ajustes necesarios.'
                ];
            case 'critical-areas':
                return [
                    'Priorizar la auditoría de las áreas identificadas con riesgo alto.',
                    'Implementar controles preventivos en las áreas de mayor exposición.',
                    'Desarrollar procedimientos específicos para el monitoreo de áreas críticas.',
                    'Capacitar al personal responsable sobre la gestión de riesgos.',
                    'Establecer indicadores de desempeño para el seguimiento de las áreas críticas.',
                    'Realizar evaluaciones periódicas para actualizar la matriz de áreas críticas.'
                ];
            case 'risk-assessment':
                return [
                    'Desarrollar e implementar un plan formal de tratamiento de riesgos.',
                    'Establecer responsables específicos para la gestión de cada riesgo identificado.',
                    'Implementar medidas de mitigación para los riesgos de nivel alto.',
                    'Crear un sistema de monitoreo continuo de los riesgos identificados.',
                    'Capacitar al personal en técnicas de identificación y evaluación de riesgos.',
                    'Realizar revisiones periódicas del registro de riesgos.'
                ];
            case 'internal-control':
                return [
                    'Fortalecer los controles que presentan efectividad menor al 70%.',
                    'Implementar un programa de monitoreo continuo del sistema de control interno.',
                    'Capacitar al personal sobre la importancia y operación de los controles.',
                    'Documentar adecuadamente todos los procedimientos de control.',
                    'Establecer indicadores de efectividad para cada control evaluado.',
                    'Realizar evaluaciones periódicas del sistema de control interno.',
                    'Implementar controles automatizados donde sea factible.'
                ];
            default:
                return ['Implementar las mejoras identificadas durante la evaluación.'];
        }
    }

    addProfessionalFooter(pdf, pageWidth, pageHeight) {
        const companyData = auditApp.companyData;
        const auditorData = auditApp.auditorData;
        const footerY = pageHeight - 50;
        
        // Footer background
        pdf.setFillColor(248, 249, 250);
        pdf.rect(0, footerY - 5, pageWidth, 55, 'F');
        
        // Signature section
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text('FIRMAS Y RESPONSABILIDADES', pageWidth/2, footerY, { align: 'center' });
        
        // Three-column signature layout
        const col1X = 30;
        const col2X = pageWidth/2 - 30;
        const col3X = pageWidth - 80;
        const sigY = footerY + 15;
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        
        // Auditor signature
        pdf.text('AUDITOR RESPONSABLE', col1X, sigY);
        pdf.line(col1X - 5, sigY + 15, col1X + 45, sigY + 15);
        pdf.setFont('helvetica', 'bold');
        pdf.text(auditorData.name, col1X, sigY + 20);
        pdf.setFont('helvetica', 'normal');
        pdf.text(auditorData.title, col1X, sigY + 25);
        pdf.text(`Mat. Prof: ${auditorData.license}`, col1X, sigY + 30);
        
        // Supervisor signature
        pdf.text('SUPERVISOR', col2X, sigY);
        pdf.line(col2X - 5, sigY + 15, col2X + 45, sigY + 15);
        pdf.setFont('helvetica', 'bold');
        pdf.text(auditorData.supervisor, col2X, sigY + 20);
        pdf.setFont('helvetica', 'normal');
        pdf.text(auditorData.supervisorTitle, col2X, sigY + 25);
        
        // Entity representative signature
        pdf.text('REPRESENTANTE LEGAL', col3X, sigY);
        pdf.line(col3X - 5, sigY + 15, col3X + 45, sigY + 15);
        pdf.setFont('helvetica', 'bold');
        pdf.text(companyData.representativeName, col3X, sigY + 20);
        pdf.setFont('helvetica', 'normal');
        pdf.text(companyData.representativeTitle, col3X, sigY + 25);
        pdf.text(companyData.name, col3X, sigY + 30);
        
        // Footer metadata
        pdf.setFontSize(7);
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Generado: ${new Date().toLocaleString('es-BO')}`, 20, pageHeight - 5);
        pdf.text('Sistema de Auditoría CGE v1.0', pageWidth - 60, pageHeight - 5);
    }

    addPageNumbers(pdf) {
        const totalPages = pdf.internal.getNumberOfPages();
        
        for (let i = 1; i <= totalPages; i++) {
            pdf.setPage(i);
            pdf.setFontSize(8);
            pdf.setTextColor(100, 100, 100);
            pdf.text(`Página ${i} de ${totalPages}`, 105, 285, { align: 'center' });
        }
    }

    downloadExcel(reportType) {
        // Load SheetJS library dynamically if not already loaded
        if (typeof XLSX === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
            script.onload = () => {
                this.generateExcelReport(reportType);
            };
            document.head.appendChild(script);
        } else {
            this.generateExcelReport(reportType);
        }
    }

    generateExcelReport(reportType) {
        // Get report data
        let reportData;
        switch (reportType) {
            case 'planning':
                reportData = {
                    title: 'Informe de Planificación de Auditoría',
                    date: new Date().toLocaleDateString('es-BO'),
                    audits: window.planningModule?.audits || [],
                    summary: {
                        total: window.planningModule?.audits.length || 0,
                        active: window.planningModule?.audits.filter(a => a.status === 'active').length || 0,
                        completed: window.planningModule?.audits.filter(a => a.status === 'completed').length || 0,
                        pending: window.planningModule?.audits.filter(a => a.status === 'pending').length || 0
                    }
                };
                break;
            case 'critical-areas':
                reportData = {
                    title: 'Matriz de Determinación de Áreas Críticas',
                    date: new Date().toLocaleDateString('es-BO'),
                    areas: window.criticalAreasModule?.areas || [],
                    summary: {
                        total: window.criticalAreasModule?.areas.length || 0,
                        high: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'high').length || 0,
                        medium: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'medium').length || 0,
                        low: window.criticalAreasModule?.areas.filter(a => a.riskLevel === 'low').length || 0
                    }
                };
                break;
            case 'risk-assessment':
                reportData = {
                    title: 'Evaluación de Riesgos y Control Interno',
                    date: new Date().toLocaleDateString('es-BO'),
                    risks: window.riskModule?.risks || [],
                    summary: {
                        total: window.riskModule?.risks.length || 0,
                        high: window.riskModule?.risks.filter(r => r.level === 'high').length || 0,
                        medium: window.riskModule?.risks.filter(r => r.level === 'medium').length || 0,
                        low: window.riskModule?.risks.filter(r => r.level === 'low').length || 0
                    }
                };
                break;
            case 'internal-control':
                reportData = {
                    title: 'Evaluación del Sistema de Control Interno',
                    date: new Date().toLocaleDateString('es-BO'),
                    controls: window.controlModule?.controls || [],
                    cosoComponents: window.controlModule?.cosoComponents || [],
                    summary: {
                        total: window.controlModule?.controls.length || 0,
                        effective: window.controlModule?.controls.filter(c => c.status === 'effective').length || 0,
                        needsImprovement: window.controlModule?.controls.filter(c => c.status === 'needs_improvement').length || 0,
                        ineffective: window.controlModule?.controls.filter(c => c.status === 'ineffective').length || 0
                    }
                };
                break;
            default:
                auditApp.showNotification('Tipo de informe no reconocido', 'error');
                return;
        }

        // Generate Excel workbook
        const workbook = XLSX.utils.book_new();
        
        // Add company and auditor info sheet
        this.addInfoSheet(workbook, reportData);
        
        // Add main data sheet based on report type
        switch (reportType) {
            case 'planning':
                this.addPlanningSheet(workbook, reportData);
                break;
            case 'critical-areas':
                this.addCriticalAreasSheet(workbook, reportData);
                break;
            case 'risk-assessment':
                this.addRiskAssessmentSheet(workbook, reportData);
                break;
            case 'internal-control':
                this.addInternalControlSheet(workbook, reportData);
                break;
        }

        // Save the Excel file
        const fileName = `${reportData.title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        
        auditApp.showNotification('Informe Excel descargado exitosamente');
    }

    addInfoSheet(workbook, reportData) {
        const companyData = auditApp.companyData;
        const auditorData = auditApp.auditorData;
        
        const infoData = [
            ['CONTRALORÍA GENERAL DEL ESTADO'],
            ['ESTADO PLURINACIONAL DE BOLIVIA'],
            [''],
            [reportData.title],
            [''],
            ['Fecha:', reportData.date],
            [''],
            ['ENTIDAD AUDITADA'],
            ['Nombre:', companyData.name],
            ['RUC/NIT:', companyData.ruc],
            ['Dirección:', companyData.address],
            ['Teléfono:', companyData.phone],
            ['Email:', companyData.email],
            ['Representante Legal:', companyData.representativeName],
            ['Cargo:', companyData.representativeTitle],
            [''],
            ['EQUIPO DE AUDITORÍA'],
            ['Auditor Responsable:', auditorData.name],
            ['Cargo:', auditorData.title],
            ['Licencia:', auditorData.license],
            ['Email:', auditorData.email],
            ['Teléfono:', auditorData.phone],
            ['Supervisor:', auditorData.supervisor],
            ['Cargo Supervisor:', auditorData.supervisorTitle],
            [''],
            ['RESUMEN EJECUTIVO'],
            ...Object.entries(reportData.summary).map(([key, value]) => [this.getSummaryLabel(key), value])
        ];

        const worksheet = XLSX.utils.aoa_to_sheet(infoData);
        
        // Set column widths
        worksheet['!cols'] = [
            { width: 25 },
            { width: 40 }
        ];

        // Style header rows
        if (worksheet['A1']) worksheet['A1'].s = { font: { bold: true, size: 14 } };
        if (worksheet['A2']) worksheet['A2'].s = { font: { bold: true, size: 12 } };
        if (worksheet['A4']) worksheet['A4'].s = { font: { bold: true, size: 12 } };

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Información');
    }

    addPlanningSheet(workbook, reportData) {
        const headers = [
            ['PLAN ANUAL DE AUDITORÍAS'],
            [''],
            ['ID', 'Auditoría', 'Entidad', 'Tipo', 'Fecha Inicio', 'Fecha Fin', 'Auditor', 'Estado', 'Progreso (%)']
        ];

        const auditRows = reportData.audits.map(audit => [
            audit.id,
            audit.name,
            audit.entity,
            audit.type,
            auditApp.formatDate(audit.startDate),
            auditApp.formatDate(audit.endDate),
            audit.auditor,
            this.getStatusText(audit.status),
            audit.progress
        ]);

        const sheetData = [...headers, ...auditRows];
        const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

        // Set column widths
        worksheet['!cols'] = [
            { width: 15 }, // ID
            { width: 35 }, // Auditoría
            { width: 30 }, // Entidad
            { width: 15 }, // Tipo
            { width: 12 }, // Fecha Inicio
            { width: 12 }, // Fecha Fin
            { width: 20 }, // Auditor
            { width: 12 }, // Estado
            { width: 12 }  // Progreso
        ];

        // Style header row
        const headerRange = XLSX.utils.decode_range(worksheet['!ref']);
        for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: 2, c: col });
            if (worksheet[cellAddress]) {
                worksheet[cellAddress].s = { 
                    font: { bold: true },
                    fill: { fgColor: { rgb: "F0F0F0" } }
                };
            }
        }

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Auditorías');
    }

    addCriticalAreasSheet(workbook, reportData) {
        const headers = [
            ['MATRIZ DE ÁREAS CRÍTICAS'],
            [''],
            ['ID', 'Área/Proceso', 'Descripción', 'I', 'P', 'R', 'Nivel', 'Estado']
        ];

        const areaRows = reportData.areas.map(area => [
            area.id,
            area.name,
            area.description || '',
            area.impact,
            area.probability,
            area.score,
            this.getRiskLevelText(area.riskLevel),
            this.getAreaStatusText(area.status)
        ]);

        const sheetData = [...headers, ...areaRows];
        const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

        // Set column widths
        worksheet['!cols'] = [
            { width: 12 }, // ID
            { width: 25 }, // Área
            { width: 40 }, // Descripción
            { width: 8 }, // Impacto
            { width: 12 }, // Probabilidad
            { width: 12 }, // Puntuación
            { width: 15 }, // Nivel
            { width: 12 }  // Estado
        ];

        // Style header row and apply conditional formatting for risk levels
        const headerRange = XLSX.utils.decode_range(worksheet['!ref']);
        for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: 2, c: col });
            if (worksheet[cellAddress]) {
                worksheet[cellAddress].s = { 
                    font: { bold: true },
                    fill: { fgColor: { rgb: "F0F0F0" } }
                };
            }
        }

        // Color code risk levels
        for (let row = 3; row < sheetData.length; row++) {
            const riskLevelCell = XLSX.utils.encode_cell({ r: row, c: 6 });
            if (worksheet[riskLevelCell]) {
                const riskLevel = worksheet[riskLevelCell].v;
                let fillColor = "FFFFFF";
                if (riskLevel === "Alto") fillColor = "FFCCCC";
                else if (riskLevel === "Medio") fillColor = "FFFFCC";
                else if (riskLevel === "Bajo") fillColor = "CCFFCC";
                
                worksheet[riskLevelCell].s = {
                    fill: { fgColor: { rgb: fillColor } }
                };
            }
        }

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Áreas Críticas');
    }

    addRiskAssessmentSheet(workbook, reportData) {
        const headers = [
            ['REGISTRO DE RIESGOS'],
            [''],
            ['ID', 'Descripción', 'Categoría', 'Probabilidad', 'Impacto', 'Nivel', 'Propietario', 'Estado', 'Mitigación']
        ];

        const riskRows = reportData.risks.map(risk => [
            risk.id,
            risk.description,
            risk.category,
            risk.probability,
            risk.impact,
            this.getRiskLevelText(risk.level),
            risk.owner,
            this.getRiskStatusText(risk.status),
            risk.mitigation || ''
        ]);

        const sheetData = [...headers, ...riskRows];
        const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

        // Set column widths
        worksheet['!cols'] = [
            { width: 12 }, // ID
            { width: 40 }, // Descripción
            { width: 15 }, // Categoría
            { width: 12 }, // Probabilidad
            { width: 10 }, // Impacto
            { width: 12 }, // Nivel
            { width: 25 }, // Propietario
            { width: 12 }, // Estado
            { width: 40 }  // Mitigación
        ];

        // Style header row and apply conditional formatting
        const headerRange = XLSX.utils.decode_range(worksheet['!ref']);
        for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: 2, c: col });
            if (worksheet[cellAddress]) {
                worksheet[cellAddress].s = { 
                    font: { bold: true },
                    fill: { fgColor: { rgb: "F0F0F0" } }
                };
            }
        }

        // Color code risk levels
        for (let row = 3; row < sheetData.length; row++) {
            const riskLevelCell = XLSX.utils.encode_cell({ r: row, c: 5 });
            if (worksheet[riskLevelCell]) {
                const riskLevel = worksheet[riskLevelCell].v;
                let fillColor = "FFFFFF";
                if (riskLevel === "Alto") fillColor = "FFCCCC";
                else if (riskLevel === "Medio") fillColor = "FFFFCC";
                else if (riskLevel === "Bajo") fillColor = "CCFFCC";
                
                worksheet[riskLevelCell].s = {
                    fill: { fgColor: { rgb: fillColor } }
                };
            }
        }

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Riesgos');
    }

    addInternalControlSheet(workbook, reportData) {
        // COSO Components Sheet
        const cosoHeaders = [
            ['EVALUACIÓN POR COMPONENTE COSO'],
            [''],
            ['Componente', 'Puntuación (%)', 'Controles', 'Estado', 'Observaciones']
        ];

        const cosoRows = reportData.cosoComponents.map(component => [
            component.name,
            component.score,
            component.controls,
            this.getComponentStatusText(component.status),
            component.score >= 85 ? 'Satisfactorio' : component.score >= 70 ? 'Aceptable' : 'Requiere mejora'
        ]);

        const cosoData = [...cosoHeaders, ...cosoRows];
        const cosoWorksheet = XLSX.utils.aoa_to_sheet(cosoData);

        // Style COSO sheet
        cosoWorksheet['!cols'] = [
            { width: 30 }, // Componente
            { width: 15 }, // Puntuación
            { width: 18 }, // Controles
            { width: 15 }, // Estado
            { width: 40 }  // Observaciones
        ];

        XLSX.utils.book_append_sheet(workbook, cosoWorksheet, 'Componentes COSO');

        // Controls Detail Sheet
        const controlsHeaders = [
            ['DETALLE DE CONTROLES'],
            [''],
            ['ID', 'Control', 'Proceso', 'Tipo', 'Efectividad (%)', 'Estado', 'Última Evaluación', 'Descripción']
        ];

        const controlsRows = reportData.controls.map(control => [
            control.id,
            control.name,
            control.process,
            control.type,
            control.effectiveness,
            this.getControlStatusText(control.status),
            control.lastEvaluation ? auditApp.formatDate(control.lastEvaluation) : 'N/A',
            control.description || ''
        ]);

        const controlsData = [...controlsHeaders, ...controlsRows];
        const controlsWorksheet = XLSX.utils.aoa_to_sheet(controlsData);

        // Set column widths for controls sheet
        controlsWorksheet['!cols'] = [
            { width: 12 }, // ID
            { width: 30 }, // Control
            { width: 20 }, // Proceso
            { width: 15 }, // Tipo
            { width: 12 }, // Efectividad
            { width: 15 }, // Estado
            { width: 15 }, // Última Evaluación
            { width: 40 }  // Descripción
        ];

        // Style headers for controls sheet
        const headerRange = XLSX.utils.decode_range(controlsWorksheet['!ref']);
        for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: 2, c: col });
            if (controlsWorksheet[cellAddress]) {
                controlsWorksheet[cellAddress].s = { 
                    font: { bold: true },
                    fill: { fgColor: { rgb: "F0F0F0" } }
                };
            }
        }

        // Color code effectiveness levels
        for (let row = 3; row < controlsData.length; row++) {
            const effectivenessCell = XLSX.utils.encode_cell({ r: row, c: 4 });
            if (controlsWorksheet[effectivenessCell]) {
                const effectiveness = controlsWorksheet[effectivenessCell].v;
                let fillColor = "FFFFFF";
                if (effectiveness >= 85) fillColor = "CCFFCC";
                else if (effectiveness >= 70) fillColor = "FFFFCC";
                else fillColor = "FFCCCC";
                
                controlsWorksheet[effectivenessCell].s = {
                    fill: { fgColor: { rgb: fillColor } }
                };
            }
        }

        XLSX.utils.book_append_sheet(workbook, controlsWorksheet, 'Controles');
    }

    getSummaryLabel(key) {
        const labels = {
            total: 'Total',
            active: 'Activos',
            completed: 'Completados',
            pending: 'Pendientes',
            high: 'Riesgo Alto',
            medium: 'Riesgo Medio',
            low: 'Riesgo Bajo',
            effective: 'Efectivos',
            needsImprovement: 'Necesitan Mejora',
            ineffective: 'Inefectivos'
        };
        return labels[key] || key;
    }

    // Utility methods
    getStatusText(status) {
        const statusMap = {
            'active': 'Activa',
            'pending': 'Pendiente',
            'completed': 'Completada',
            'suspended': 'Suspendida'
        };
        return statusMap[status] || status;
    }

    getRiskLevelText(level) {
        const levelMap = {
            'high': 'Alto',
            'medium': 'Medio',
            'low': 'Bajo'
        };
        return levelMap[level] || level;
    }

    getAreaStatusText(status) {
        const statusMap = {
            'active': 'Activa',
            'monitored': 'Monitoreada',
            'reviewed': 'Revisada',
            'closed': 'Cerrada'
        };
        return statusMap[status] || status;
    }

    getRiskStatusText(status) {
        const statusMap = {
            'active': 'Activo',
            'mitigated': 'Mitigado',
            'monitored': 'Monitoreado',
            'closed': 'Cerrado'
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

    getComponentStatusText(status) {
        const statusMap = {
            'excellent': 'Excelente',
            'good': 'Bueno',
            'needs_improvement': 'Necesita Mejora'
        };
        return statusMap[status] || status;
    }

    getPrintStyles() {
        return `
            body {
                font-family: Arial, sans-serif;
                line-height: 1.4;
                margin: 20px;
                color: #333;
            }
            .report-header {
                text-align: center;
                margin-bottom: 30px;
                padding-bottom: 20px;
                border-bottom: 2px solid #1a365d;
            }
            .report-header h1 {
                color: #1a365d;
                font-size: 24px;
                margin: 5px 0;
            }
            .report-header h2 {
                color: #2d3748;
                font-size: 18px;
                margin: 5px 0;
            }
            .report-header h3 {
                color: #4a5568;
                font-size: 16px;
                margin: 10px 0;
            }
            .report-divider {
                border: none;
                border-top: 1px solid #e2e8f0;
                margin: 20px 0;
            }
            .report-section {
                margin-bottom: 25px;
            }
            .report-section h3 {
                color: #1a365d;
                font-size: 16px;
                margin-bottom: 15px;
                text-transform: uppercase;
                border-bottom: 1px solid #e2e8f0;
                padding-bottom: 5px;
            }
            .summary-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
                margin-bottom: 20px;
            }
            .summary-item {
                display: flex;
                justify-content: space-between;
                padding: 10px;
                background: #f7fafc;
                border-radius: 4px;
            }
            .summary-label {
                font-weight: 500;
            }
            .summary-value {
                font-weight: bold;
                color: #1a365d;
            }
            .report-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
                font-size: 12px;
            }
            .report-table th,
            .report-table td {
                border: 1px solid #e2e8f0;
                padding: 8px;
                text-align: left;
            }
            .report-table th {
                background: #f7fafc;
                font-weight: bold;
                color: #2d3748;
            }
            .report-table tr:nth-child(even) {
                background: #f9fafb;
            }
            .risk-detail {
                background: #fed7d7;
                padding: 10px;
                margin: 10px 0;
                border-left: 4px solid #e53e3e;
                border-radius: 4px;
            }
            .signature-section {
                display: flex;
                justify-content: space-around;
                margin: 40px 0;
            }
            .signature {
                text-align: center;
            }
            .signature-line {
                width: 200px;
                height: 1px;
                background: #2d3748;
                margin: 40px auto 10px;
            }
            .report-footer {
                margin-top: 40px;
                border-top: 1px solid #e2e8f0;
                padding-top: 20px;
            }
            .report-metadata {
                text-align: right;
                font-size: 12px;
                color: #718096;
                margin-top: 20px;
            }
            .report-entity-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 30px;
                margin: 20px 0;
                padding: 20px;
                background: #f8f9fa;
                border-radius: 8px;
            }
            .entity-section h4,
            .auditor-section h4 {
                color: #1a365d;
                font-size: 14px;
                margin-bottom: 10px;
                text-transform: uppercase;
                border-bottom: 1px solid #dee2e6;
                padding-bottom: 5px;
            }
            .entity-details p,
            .auditor-details p {
                margin: 5px 0;
                font-size: 12px;
            }
            .entity-signature {
                display: flex;
                justify-content: center;
                margin: 20px 0;
            }
            @media print {
                body { margin: 0; }
                .report-section { page-break-inside: avoid; }
            }
        `;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.reportsModule = new ReportsModule();
});