<template>
  <div class="container mt-5">
    <div class="card shadow-lg p-4 report-card">
      <h2 class="text-center mb-4">Report Analysis Vulnerabilities</h2>

      <div v-if="reportData && reportQuality" class="report-content">
        <div class="row text-center mb-4">
          <h5>Code infos :</h5>
          <div
            class="col-md-3 col-6 mb-3"
            v-for="(metric, index) in reportData.measures"
            :key="index"
          >
            <div class="metric-box">
              <i :class="getIcon(metric.metric)" class="metric-icon"></i>
              <h5 class="mt-2 text-capitalize">{{ metric.metric }}</h5>
              <p class="fw-bold">{{ metric.value }}</p>
            </div>
          </div>
        </div>

        <div class="row text-center mb-4" v-if="severityData">
          <h5>Severity :</h5>
          <div
            class="col-md-3 col-6 mb-3"
            v-for="severity in orderedSeverities"
            :key="severity"
          >
            <div class="metric-box">
              <i :class="getSeverityIcon(severity)" class="metric-icon"></i>
              <h5 class="mt-2 text-capitalize">{{ severity }}</h5>
              <p class="fw-bold">{{ severityData[severity] }}</p>
            </div>
          </div>
        </div>

        <div class="status-section text-center mt-4">
          <h4 class="fw-bold">Statut Qualité</h4>
          <span :class="getStatusClass(reportQuality.status)">
            {{ reportQuality.status }}
          </span>
          <p class="mt-2 text-muted">
            Dernière analyse le {{ formatDate(reportQuality.period?.date) }}
          </p>
        </div>

        <div v-if="reportSnyk" class="mt-5">
          <h4 class="fw-bold text-center mb-4">Snyk Vulnerabilities Report</h4>
          
          <div class="card mb-4">
            <div class="card-header bg-light">
              <h5 class="mb-0">Summary</h5>
            </div>
            <div class="card-body">
              <div class="row text-center">
                <div class="col-md-4 mb-3">
                  <div class="metric-box">
                    <i class="bi bi-shield-fill text-primary metric-icon"></i>
                    <h5 class="mt-2">Total Issues</h5>
                    <p class="fw-bold">{{ reportSnyk.vulnerabilities.length }}</p>
                  </div>
                </div>
                <div class="col-md-4 mb-3">
                  <div class="metric-box">
                    <i class="bi bi-exclamation-triangle-fill text-warning metric-icon"></i>
                    <h5 class="mt-2">High Severity</h5>
                    <p class="fw-bold">{{ countBySeverity('high') }}</p>
                  </div>
                </div>
                <div class="col-md-4 mb-3">
                  <div class="metric-box">
                    <i class="bi bi-check-circle-fill text-success metric-icon"></i>
                    <h5 class="mt-2">Fixable</h5>
                    <p class="fw-bold">{{ countFixable() }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card mb-4">
            <div class="card-header bg-light">
              <h5 class="mb-0">File Analysis Coverage</h5>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6 mb-3" v-for="(coverage, index) in reportSnyk.fileCoverage" :key="index">
                  <div class="card h-100">
                    <div class="card-body">
                      <div class="d-flex justify-content-between align-items-center mb-2">
                        <h5 class="card-title mb-0">
                          <i :class="getLangIcon(coverage.lang)"></i> {{ coverage.lang }}
                        </h5>
                        <span class="badge" :class="getCoverageStatusClass(coverage.type)">
                          {{ coverage.type }}
                        </span>
                      </div>
                      <div class="progress mb-2" style="height: 20px;">
                        <div 
                          class="progress-bar" 
                          :class="getCoverageProgressClass(coverage.type)"
                          role="progressbar" 
                          :style="{ width: calculateCoverageWidth(coverage) }" 
                          :aria-valuenow="coverage.files" 
                          aria-valuemin="0" 
                          :aria-valuemax="totalFiles">
                          {{ coverage.files }} files
                        </div>
                      </div>
                      <p class="card-text small text-muted mb-0">
                        <span :class="coverage.isSupported ? 'text-success' : 'text-danger'">
                          {{ coverage.isSupported ? 'Supported' : 'Not Supported' }}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header bg-light">
              <h5 class="mb-0">Vulnerabilities Details</h5>
            </div>
            <div class="card-body">
              <div v-for="(vuln, index) in reportSnyk.vulnerabilities" :key="index" class="mb-4 p-3 border rounded">
                <div class="d-flex justify-content-between align-items-start">
                  <h5 :class="getSeverityTextClass(vuln.level)">
                    {{ vuln.message || 'No title available' }}
                  </h5>
                  <span :class="getSeverityBadgeClass(vuln.level)" class="badge">
                    {{ vuln.level }}
                  </span>
                </div>
                <div class="mt-2">
                  <p class="mb-1"><strong>File:</strong> {{ vuln.file }} (Line: {{ vuln.line }})</p>
                  <p class="mb-1"><strong>Rule:</strong> {{ vuln.ruleId }}</p>
                  <p class="mb-1"><strong>Priority Score:</strong> {{ vuln.priorityScore }}</p>
                  <p class="mb-1">
                    <strong>Fixable:</strong> 
                    <span :class="vuln.isAutofixable ? 'text-success' : 'text-danger'">
                      {{ vuln.isAutofixable ? 'Yes' : 'No' }}
                    </span>
                  </p>
                </div>
                <button v-if="findRuleHelp(vuln.ruleId)" 
                        class="btn btn-sm btn-outline-info mt-2"
                        @click="toggleHelp(index)">
                  {{ showHelp[index] ? 'Hide Help' : 'Show Help' }}
                </button>
                <div v-if="showHelp[index]" class="mt-3 p-2 bg-light rounded">
                  <div v-html="findRuleHelp(vuln.ruleId)"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center mt-4">
          <button class="btn btn-outline-primary" @click="downloadPdf">
            Télécharger en PDF
          </button>
        </div>
      </div>

      <div v-else class="text-center text-muted">
        <p>Aucun rapport généré pour le moment.</p>
      </div>
    </div>
  </div>
</template>

<script>
import reportService from "@/services/reportService";
import html2pdf from "html2pdf.js";

export default {
  name: "ReportDetails",
  props: ["reportId"],

  data() {
    return {
      reportData: null,
      reportQuality: null,
      severityData: null,
      reportSnyk: null,
      showHelp: {},
      totalFiles: 0
    };
  },

  computed: {
    orderedSeverities() {
      return ["blocker", "critical", "major", "minor", "info"];
    }
  },

  methods: {
    async getReport() {
      try {
        const report = await reportService.getReportById(this.reportId);
        this.reportData = report.reportData.component;
        this.reportQuality = report.reportQuality.projectStatus;
        this.severityData = report.severityData;
        this.reportSnyk = report.reportSnyk;
        
        if (this.reportSnyk?.fileCoverage) {
          this.totalFiles = this.reportSnyk.fileCoverage.reduce((sum, cov) => sum + cov.files, 0);
        }
      } catch (error) {
        console.error("Erreur de chargement du rapport :", error);
      }
    },

    getIcon(metric) {
      const icons = {
        "coverage": "bi bi-pie-chart-fill text-primary",
        "complexity": "bi bi-graph-up-arrow text-warning",
        "ncloc": "bi bi-file-earmark-code text-info",
        "violations": "bi bi-exclamation-triangle-fill text-danger"
      };
      return icons[metric] || "bi bi-question-circle";
    },

    getSeverityIcon(severity) {
      const icons = {
        "blocker": "bi bi-x-octagon-fill text-danger",
        "critical": "bi bi-exclamation-octagon-fill text-warning",
        "major": "bi bi-exclamation-triangle-fill text-warning",
        "minor": "bi bi-info-circle-fill text-info",
        "info": "bi bi-lightbulb-fill text-secondary"
      };
      return icons[severity] || "bi bi-question-circle";
    },

    getStatusClass(status) {
      const classes = {
        "OK": "badge bg-success",
        "ERROR": "badge bg-danger",
        "WARN": "badge bg-warning text-dark"
      };
      return classes[status] || "badge bg-secondary";
    },

    formatDate(dateStr) {
      return new Date(dateStr).toLocaleString();
    },

    downloadPdf() {
      const element = this.$el.querySelector(".report-card");
      const opt = {
        margin: 0.5,
        filename: `rapport-${this.reportId}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      };
      html2pdf().from(element).set(opt).save();
    },

    countBySeverity(severity) {
      if (!this.reportSnyk?.vulnerabilities) return 0;
      return this.reportSnyk.vulnerabilities.filter(
        v => v.level.toLowerCase() === severity.toLowerCase()
      ).length;
    },

    countFixable() {
      if (!this.reportSnyk?.vulnerabilities) return 0;
      return this.reportSnyk.vulnerabilities.filter(v => v.isAutofixable).length;
    },

    findRuleHelp(ruleId) {
      if (!this.reportSnyk?.rules) return null;
      const rule = this.reportSnyk.rules.find(r => r.id === ruleId);
      return rule?.help || null;
    },

    toggleHelp(index) {
      this.$set(this.showHelp, index, !this.showHelp[index]);
    },

    getSeverityBadgeClass(severity) {
      const classes = {
        'error': 'bg-danger',
        'critical': 'bg-danger',
        'high': 'bg-danger',
        'warning': 'bg-warning text-dark',
        'medium': 'bg-warning text-dark',
        'low': 'bg-info'
      };
      return classes[severity.toLowerCase()] || 'bg-secondary';
    },

    getSeverityTextClass(severity) {
      const classes = {
        'error': 'text-danger',
        'critical': 'text-danger',
        'high': 'text-danger',
        'warning': 'text-warning',
        'medium': 'text-warning',
        'low': 'text-info'
      };
      return classes[severity.toLowerCase()] || 'text-muted';
    },

    getLangIcon(lang) {
      const icons = {
        'Python': 'bi-filetype-py',
        'HTML': 'bi-filetype-html',
        'XML': 'bi-filetype-xml',
        'JavaScript': 'bi-filetype-js',
        'Java': 'bi-filetype-java'
      };
      return icons[lang] || 'bi-file-earmark-text';
    },

    getCoverageStatusClass(type) {
      const classes = {
        'SUPPORTED': 'bg-success',
        'FAILED_PARSING': 'bg-warning text-dark',
        'UNSUPPORTED': 'bg-secondary'
      };
      return classes[type] || 'bg-info';
    },

    getCoverageProgressClass(type) {
      const classes = {
        'SUPPORTED': 'bg-success',
        'FAILED_PARSING': 'bg-warning',
        'UNSUPPORTED': 'bg-secondary'
      };
      return classes[type] || 'bg-info';
    },

    calculateCoverageWidth(coverage) {
      if (!this.totalFiles) return '0%';
      return `${(coverage.files / this.totalFiles) * 100}%`;
    }
  },

  mounted() {
    this.getReport();
  }
};
</script>

<style scoped>
.report-card {
  max-width: 900px;
  margin: auto;
  border-radius: 16px;
  background: #fdfdfd;
}

.metric-box {
  background: #f0f4f8;
  border-radius: 12px;
  padding: 20px;
  transition: transform 0.3s ease;
}

.metric-box:hover {
  transform: translateY(-5px);
  box-shadow: 0px 6px 18px rgba(0, 0, 0, 0.1);
}

.metric-icon {
  font-size: 32px;
}

.status-section span {
  font-size: 1.2rem;
  padding: 8px 16px;
  border-radius: 30px;
}
</style>