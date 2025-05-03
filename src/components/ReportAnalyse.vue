<template>
  <div class="container mt-5">
    <div class="card shadow-lg p-4 report-card">
      <h2 class="text-center mb-4 report-title">Report Analysis Vulnerabilities</h2>

      <div v-if="reportData && reportQuality" class="report-content">
        <div class="row text-center mb-5">
          <h5 class="section-title">Code Metrics</h5>
          <div
            class="col-md-3 col-6 mb-3"
            v-for="(metric, index) in reportData.measures"
            :key="index"
          >
            <div class="metric-box">
              <i :class="getIcon(metric.metric)" class="metric-icon"></i>
              <h5 class="mt-3 metric-title">{{ metric.metric }}</h5>
              <p class="metric-value">{{ metric.value }}</p>
            </div>
          </div>
        </div>

        <div class="row text-center mb-5" v-if="severityData">
          <h5 class="section-title">Severity Distribution</h5>
          <div
            class="col-md-3 col-6 mb-3"
            v-for="severity in orderedSeverities"
            :key="severity"
          >
            <div class="metric-box severity-box">
              <i :class="getSeverityIcon(severity)" class="metric-icon"></i>
              <h5 class="mt-3 metric-title">{{ severity }}</h5>
              <p class="metric-value">{{ severityData[severity] }}</p>
            </div>
          </div>
        </div>

        <!-- Issues Details Section -->
        <div class="issues-section mt-5" v-if="this.issuesData.issues && this.issuesData.issues.length > 0">
          <div class="card issues-card">
            <div class="card-header issues-header d-flex justify-content-between align-items-center">
              <h5 class="mb-0 section-title">Issues Details</h5>
              <span class="badge issue-count">{{ issuesData.length }} issues found</span>
            </div>
            <div class="card-body p-0">
              <div class="list-group issue-list">
                <div v-for="(issue, index) in this.issuesData.issues" :key="index" class="list-group-item issue-item">
                  <div 
                    class="d-flex justify-content-between align-items-center cursor-pointer issue-summary" 
                    @click="toggleIssueDetails(index)"
                  >
                    <div>
                      <span :class="getSeverityBadgeClass(issue.severity)" class="badge severity-badge me-3">
                        {{ issue.severity }}
                      </span>
                      <strong class="issue-message">{{ issue.message }}</strong>
                    </div>
                    <i 
                      :class="{
                        'bi bi-chevron-down': !expandedIssues[index],
                        'bi bi-chevron-up': expandedIssues[index]
                      }" 
                      class="ms-2 toggle-icon"
                    ></i>
                  </div>
                  
                  <div v-if="expandedIssues[index]" class="mt-3 p-4 issue-details">
                    <div class="row">
                      <div class="col-md-6">
                        <p class="detail-item"><span class="detail-label">File:</span> {{ issue.component.replace('library-management-system:', '') }}</p>
                        <p class="detail-item"><span class="detail-label">Line:</span> {{ issue.line }}</p>
                        <p class="detail-item"><span class="detail-label">Rule:</span> {{ issue.rule }}</p>
                        <p class="detail-item"><span class="detail-label">Type:</span> {{ issue.type }}</p>
                      </div>
                      <div class="col-md-6">
                        <p class="detail-item"><span class="detail-label">Status:</span> {{ issue.status }}</p>
                        <p class="detail-item"><span class="detail-label">Effort:</span> {{ issue.effort }}</p>
                        <p class="detail-item"><span class="detail-label">Created:</span> {{ formatDate(issue.creationDate) }}</p>
                        <p class="detail-item"><span class="detail-label">Updated:</span> {{ formatDate(issue.updateDate) }}</p>
                      </div>
                    </div>
                    
                    <div v-if="issue.flows && issue.flows.length > 0" class="mt-4">
                      <h6 class="duplication-title">Duplications Found:</h6>
                      <ul class="list-group duplication-list">
                        <li 
                          v-for="(flow, flowIndex) in issue.flows" 
                          :key="flowIndex" 
                          class="list-group-item duplication-item"
                        >
                          <p v-for="(location, locIndex) in flow.locations" :key="locIndex" class="duplication-line">
                            Line {{ location.textRange.startLine }}: {{ location.msg }}
                          </p>
                        </li>
                      </ul>
                    </div>
                    
                    <div class="mt-3 tag-container">
                      <span 
                        v-for="(tag, tagIndex) in issue.tags" 
                        :key="tagIndex" 
                        class="badge tag-badge me-2 mb-2"
                      >
                        {{ tag }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="status-section text-center mt-5">
          <h4 class="status-title">Quality Status</h4>
          <span :class="getStatusClass(reportQuality.status)" class="status-badge">
            {{ reportQuality.status }}
          </span>
          <p class="last-analysis mt-2">
            Last analyzed on {{ formatDate(reportQuality.period?.date) }}
          </p>
        </div>

        <div v-if="reportSnyk" class="mt-5">
          <h4 class="text-center mb-5 section-title">Snyk Vulnerabilities Report</h4>
          
          <div class="card summary-card mb-5">
            <div class="card-header summary-header">
              <h5 class="mb-0">Summary</h5>
            </div>
            <div class="card-body">
              <div class="row text-center">
                <div class="col-md-4 mb-3">
                  <div class="metric-box summary-metric">
                    <i class="bi bi-shield-fill metric-icon summary-icon"></i>
                    <h5 class="mt-3 metric-title">Total Issues</h5>
                    <p class="metric-value">{{ reportSnyk.vulnerabilities.length }}</p>
                  </div>
                </div>
                <div class="col-md-4 mb-3">
                  <div class="metric-box summary-metric">
                    <i class="bi bi-exclamation-triangle-fill metric-icon high-severity-icon"></i>
                    <h5 class="mt-3 metric-title">High Severity</h5>
                    <p class="metric-value">{{ countBySeverity('high') }}</p>
                  </div>
                </div>
                <div class="col-md-4 mb-3">
                  <div class="metric-box summary-metric">
                    <i class="bi bi-check-circle-fill metric-icon fixable-icon"></i>
                    <h5 class="mt-3 metric-title">Fixable</h5>
                    <p class="metric-value">{{ countFixable() }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card coverage-card mb-5">
            <div class="card-header coverage-header">
              <h5 class="mb-0">File Analysis Coverage</h5>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6 mb-4" v-for="(coverage, index) in reportSnyk.fileCoverage" :key="index">
                  <div class="card h-100 coverage-item">
                    <div class="card-body">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5 class="card-title mb-0 coverage-language">
                          <i :class="getLangIcon(coverage.lang)" class="me-2"></i> {{ coverage.lang }}
                        </h5>
                        <span class="badge coverage-status" :class="getCoverageStatusClass(coverage.type)">
                          {{ coverage.type }}
                        </span>
                      </div>
                      <div class="progress mb-3 coverage-progress">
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
                      <p class="card-text small coverage-support">
                        <span :class="coverage.isSupported ? 'text-success' : 'text-danger'">
                          <i :class="coverage.isSupported ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill'" class="me-1"></i>
                          {{ coverage.isSupported ? 'Supported' : 'Not Supported' }}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card vulnerabilities-card">
            <div class="card-header vulnerabilities-header">
              <h5 class="mb-0">Vulnerabilities Details</h5>
            </div>
            <div class="card-body">
              <div v-for="(vuln, index) in reportSnyk.vulnerabilities" :key="index" class="mb-4 p-4 vulnerability-item">
                <div class="d-flex justify-content-between align-items-start">
                  <h5 :class="getSeverityTextClass(vuln.level)" class="vulnerability-title">
                    {{ vuln.message || 'No title available' }}
                  </h5>
                  <span :class="getSeverityBadgeClass(vuln.level)" class="badge vulnerability-severity">
                    {{ vuln.level }}
                  </span>
                </div>
                <div class="mt-3 vulnerability-details">
                  <p class="mb-2"><span class="detail-label">File:</span> {{ vuln.file }} (Line: {{ vuln.line }})</p>
                  <p class="mb-2"><span class="detail-label">Rule:</span> {{ vuln.ruleId }}</p>
                  <p class="mb-2"><span class="detail-label">Priority Score:</span> {{ vuln.priorityScore }}</p>
                  <p class="mb-2">
                    <span class="detail-label">Fixable:</span> 
                    <span :class="vuln.isAutofixable ? 'text-success' : 'text-danger'">
                      <i :class="vuln.isAutofixable ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill'" class="ms-1"></i>
                      {{ vuln.isAutofixable ? 'Yes' : 'No' }}
                    </span>
                  </p>
                </div>
                <button v-if="findRuleHelp(vuln.ruleId)" 
                        class="btn btn-sm help-button mt-3"
                        @click="toggleHelp(index)">
                  <i :class="showHelp[index] ? 'bi bi-chevron-up' : 'bi bi-chevron-down'" class="me-1"></i>
                  {{ showHelp[index] ? 'Hide Help' : 'Show Help' }}
                </button>
                <div v-if="showHelp[index]" class="mt-3 p-3 help-content">
                  <div v-html="findRuleHelp(vuln.ruleId)"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center mt-5">
          <button class="btn download-btn" @click="downloadPdf">
            <i class="bi bi-download me-2"></i> Download PDF
          </button>
        </div>
      </div>

      <div v-else class="text-center text-muted no-report">
        <i class="bi bi-file-earmark-excel no-report-icon"></i>
        <p class="no-report-text">No report generated yet</p>
      </div>
    </div>
  </div>
</template>

<script>
import jenkinsService from "@/services/jenkinsService";
import sonarqubeService from "@/services/sonarqubeService";
import html2pdf from "html2pdf.js";

export default {
  name: "SastReport",
  props: ["project"],

  data() {
    return {
      reportData: null,
      reportQuality: null,
      severityData: null,
      reportSnyk: null,
      issuesData:null,
      showHelp: {},
      expandedIssues: {},
    };
  },

  computed: {
    orderedSeverities() {
      return ["blocker", "critical", "major", "minor", "info"];
    },
    totalFiles() {
      if (!this.reportSnyk?.fileCoverage) return 0;
      return this.reportSnyk.fileCoverage.reduce((sum, cov) => sum + cov.files, 0);
    }
  },

  methods: {
    async startAnalysis() {
      try {
        const response = await sonarqubeService.login();
        const authToken = response.authToken;


        const metrics = await sonarqubeService.getAnalysis(authToken, this.project);
        const quality = await sonarqubeService.isPassed(authToken, this.project);
        const severity = await sonarqubeService.getSeverity(authToken, this.project);
        const issues = await sonarqubeService.getCodeIssues(authToken,this.project) ;
        console.log(issues) ;

        this.reportData = metrics.component;
        this.reportQuality = quality.projectStatus;
        this.severityData = severity;
        this.issuesData = issues ;

      } 
      catch (error) {
        console.error("Erreur d'analyse :", error);
      }
    },
    toggleIssueDetails(index) {
      this.expandedIssues = {
        ...this.expandedIssues,
        [index]: !this.expandedIssues[index]
      }
    },

    getIcon(metric) {
      switch (metric) {
        case "coverage": return "bi bi-pie-chart-fill text-primary";
        case "complexity": return "bi bi-graph-up-arrow text-warning";
        case "ncloc": return "bi bi-file-earmark-code text-info";
        case "violations": return "bi bi-exclamation-triangle-fill text-danger";
        default: return "bi bi-question-circle";
      }
    },

    getSeverityIcon(severity) {
      switch (severity) {
        case "blocker": return "bi bi-x-octagon-fill text-danger";
        case "critical": return "bi bi-exclamation-octagon-fill text-warning";
        case "major": return "bi bi-exclamation-triangle-fill text-warning";
        case "minor": return "bi bi-info-circle-fill text-info";
        case "info": return "bi bi-lightbulb-fill text-secondary";
        default: return "bi bi-question-circle";
      }
    },

    getStatusClass(status) {
      switch (status) {
        case "OK": return "badge bg-success";
        case "ERROR": return "badge bg-danger";
        case "WARN": return "badge bg-warning text-dark";
        default: return "badge bg-secondary";
      }
    },

    formatDate(dateStr) {
      const date = new Date(dateStr);
      return date.toLocaleString();
    },

    downloadPdf() {
      const element = this.$el.querySelector(".report-card");
      const opt = {
        margin: 0.5,
        filename: `rapport-sast-${this.project}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      };
      html2pdf().from(element).set(opt).save();
    },

    async getSnykReport() {
      try {
        const response = await jenkinsService.getReport();
        this.reportSnyk = {
          metadata: {
            tool: response.runs[0].tool.driver.name,
            version: response.runs[0].tool.driver.version
          },
          rules: response.runs[0].tool.driver.rules.map(rule => ({
            id: rule.id,
            name: rule.name,
            description: rule.shortDescription.text,
            help: rule.help.markdown,
            severity: rule.defaultConfiguration.level
          })),
          vulnerabilities: response.runs[0].results.map(result => ({
            ruleId: result.ruleId,
            level: result.level,
            message: result.message.text,
            file: result.locations[0].physicalLocation.artifactLocation.uri,
            line: result.locations[0].physicalLocation.region.startLine,
            priorityScore: result.properties.priorityScore,
            isAutofixable: result.properties.isAutofixable || false
          })),
          fileCoverage: response.runs[0].properties.coverage
        };
      } catch (error) {
        console.error("Error fetching Snyk report:", error);
      }
    },

    countBySeverity(severity) {
      if (!this.reportSnyk) return 0;
      return this.reportSnyk.vulnerabilities.filter(
        v => v.level.toLowerCase() === severity.toLowerCase()
      ).length;
    },

    countFixable() {
      if (!this.reportSnyk) return 0;
      return this.reportSnyk.vulnerabilities.filter(v => v.isAutofixable).length;
    },

    findRuleHelp(ruleId) {
      if (!this.reportSnyk) return null;
      const rule = this.reportSnyk.rules.find(r => r.id === ruleId);
      return rule ? rule.help : null;
    },

    toggleHelp(index) {
      this.$set(this.showHelp, index, !this.showHelp[index]);
    },

    getSeverityBadgeClass(severity) {
      switch (severity.toLowerCase()) {
        case 'error': case 'critical': case 'high': return 'bg-danger';
        case 'warning': case 'medium': return 'bg-warning text-dark';
        case 'low': return 'bg-info';
        default: return 'bg-secondary';
      }
    },

    getSeverityTextClass(severity) {
      switch (severity.toLowerCase()) {
        case 'error': case 'critical': case 'high': return 'text-danger';
        case 'warning': case 'medium': return 'text-warning';
        case 'low': return 'text-info';
        default: return 'text-muted';
      }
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
      return {
        'SUPPORTED': 'bg-success',
        'FAILED_PARSING': 'bg-warning text-dark',
        'UNSUPPORTED': 'bg-secondary'
      }[type] || 'bg-info';
    },

    getCoverageProgressClass(type) {
      return {
        'SUPPORTED': 'bg-success',
        'FAILED_PARSING': 'bg-warning',
        'UNSUPPORTED': 'bg-secondary'
      }[type] || 'bg-info';
    },

    calculateCoverageWidth(coverage) {
      if (!this.totalFiles) return '0%';
      return `${(coverage.files / this.totalFiles) * 100}%`;
    }
  },

  mounted() {
    this.startAnalysis();
    this.getSnykReport();
  }
};
</script>

<style scoped>
/* Base Styles */
.report-card {
  max-width: 1200px;
  margin: auto;
  border-radius: 16px;
  border: none;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  padding: 2.5rem;
}

.report-title {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  margin-top: 1rem;
  margin-bottom: 2rem;
  letter-spacing: -0.5px;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Metric Boxes */
.metric-box {
  background: white;
  border-radius: 12px;
  padding: 25px 15px;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.03);
}

.metric-box:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  border-color: #cbd5e0;
}

.metric-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.summary-icon {
  color: #4299e1;
}

.high-severity-icon {
  color: #e53e3e;
}

.fixable-icon {
  color: #38a169;
}

.metric-title {
  font-size: 1rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 0;
}

/* Severity Boxes */
.severity-box {
  border-top: 4px solid;
}

.severity-box[class*="blocker"] { border-color: #e53e3e; }
.severity-box[class*="critical"] { border-color: #dd6b20; }
.severity-box[class*="major"] { border-color: #d69e2e; }
.severity-box[class*="minor"] { border-color: #38a169; }
.severity-box[class*="info"] { border-color: #4299e1; }

/* Issues Section */
.issues-card {
  border: none;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.issues-header {
  background: #2c3e50;
  color: white;
  padding: 1rem 1.5rem;
  border-bottom: none;
}

.issue-count {
  background: #4299e1;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.4rem 0.8rem;
  border-radius: 50px;
}

.issue-list {
  border-radius: 0 0 12px 12px;
}

.issue-item {
  border: none;
  border-bottom: 1px solid #e2e8f0;
  padding: 1.25rem 1.5rem;
  transition: background-color 0.2s ease;
}

.issue-item:last-child {
  border-bottom: none;
}

.issue-item:hover {
  background-color: #f8fafc;
}

.issue-summary {
  padding: 0.5rem 0;
}

.severity-badge {
  font-size: 0.75rem;
  padding: 0.35rem 0.75rem;
  border-radius: 50px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.issue-message {
  font-size: 1rem;
  color: #2d3748;
}

.toggle-icon {
  font-size: 1.1rem;
  color: #718096;
  transition: transform 0.2s ease;
}

.issue-details {
  background: #f8fafc;
  border-radius: 8px;
  margin-top: 1rem;
}

.detail-item {
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
  color: #4a5568;
}

.detail-label {
  font-weight: 600;
  color: #2d3748;
  margin-right: 0.5rem;
}

.duplication-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 1rem;
}

.duplication-list {
  border-radius: 8px;
}

.duplication-item {
  padding: 0.75rem 1rem;
  border: 1px solid #e2e8f0;
  margin-bottom: 0.5rem;
  border-radius: 6px;
  background: white;
}

.duplication-line {
  font-size: 0.9rem;
  color: #4a5568;
  margin-bottom: 0.25rem;
}

.tag-container {
  display: flex;
  flex-wrap: wrap;
}

.tag-badge {
  background: #e2e8f0;
  color: #4a5568;
  font-size: 0.75rem;
  padding: 0.35rem 0.75rem;
  border-radius: 50px;
  font-weight: 500;
}

/* Status Section */
.status-section {
  padding: 2rem;
  background: #f8fafc;
  border-radius: 12px;
  margin: 2rem 0;
}

.status-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 1rem;
}

.status-badge {
  font-size: 1.1rem;
  font-weight: 700;
  padding: 0.5rem 1.5rem;
  border-radius: 50px;
  display: inline-block;
}

.last-analysis {
  font-size: 0.95rem;
  color: #718096;
}

/* Summary Card */
.summary-card {
  border: none;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.summary-header {
  background: #2c3e50;
  color: white;
  padding: 1rem 1.5rem;
  border-bottom: none;
}

.summary-metric {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

/* Coverage Card */
.coverage-card {
  border: none;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.coverage-header {
  background: #2c3e50;
  color: white;
  padding: 1rem 1.5rem;
  border-bottom: none;
}

.coverage-item {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease;
}

.coverage-item:hover {
  transform: translateY(-3px);
}

.coverage-language {
  font-size: 1rem;
  font-weight: 600;
  color: #2d3748;
}

.coverage-status {
  font-size: 0.8rem;
  padding: 0.3rem 0.7rem;
  border-radius: 50px;
  font-weight: 600;
}

.coverage-progress {
  height: 40px;
  border-radius: 5px;
  background: #e2e8f0;
}

.coverage-progress .progress-bar {
  border-radius: 5px;
}

.coverage-support {
  font-weight: 500;
}

/* Vulnerabilities Card */
.vulnerabilities-card {
  border: none;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.vulnerabilities-header {
  background: #2c3e50;
  color: white;
  padding: 1rem 1.5rem;
  border-bottom: none;
}

.vulnerability-item {
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.vulnerability-item:hover {
  border-color: #cbd5e0;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
}

.vulnerability-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.vulnerability-severity {
  font-size: 0.8rem;
  padding: 0.35rem 0.8rem;
  border-radius: 50px;
  font-weight: 700;
}

.vulnerability-details {
  font-size: 0.95rem;
  color: #4a5568;
}

.help-button {
  border: 1px solid #cbd5e0;
  color: #4a5568;
  font-weight: 500;
  padding: 0.35rem 0.9rem;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.help-button:hover {
  background: #edf2f7;
  border-color: #a0aec0;
}

.help-content {
  background: #f8fafc;
  border-radius: 8px;
  font-size: 0.95rem;
  line-height: 1.6;
}

/* Download Button */
.download-btn {
  background: #4299e1;
  color: white;
  font-weight: 600;
  padding: 0.75rem 1.75rem;
  border-radius: 8px;
  border: none;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(66, 153, 225, 0.3);
}

.download-btn:hover {
  background: #3182ce;
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(66, 153, 225, 0.4);
}

.download-btn:active {
  transform: translateY(0);
}

/* No Report State */
.no-report {
  padding: 3rem;
}

.no-report-icon {
  font-size: 3rem;
  color: #cbd5e0;
  margin-bottom: 1rem;
}

.no-report-text {
  font-size: 1.1rem;
  color: #a0aec0;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .report-card {
    padding: 1.5rem;
  }
  
  .report-title {
    font-size: 1.75rem;
  }
  
  .metric-box {
    padding: 1.5rem 1rem;
  }
  
  .metric-icon {
    font-size: 2rem;
  }
  
  .metric-value {
    font-size: 1.25rem;
  }
  
  .section-title {
    font-size: 1.1rem;
  }
}
</style>