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

        <!-- New Issues Details Section -->
        <div class="issues-section mt-4" v-if="this.issuesData.issues && this.issuesData.issues.length > 0">
          <div class="card">
            <div class="card-header bg-light d-flex justify-content-between align-items-center">
              <h5 class="mb-0">Issues Details</h5>
              <span class="badge bg-primary">{{ issuesData.length }} issues found</span>
            </div>
            <div class="card-body">
              <div class="list-group">
                <div v-for="(issue, index) in this.issuesData.issues" :key="index" class="list-group-item">
                  <div 
                    class="d-flex justify-content-between align-items-center cursor-pointer" 
                    @click="toggleIssueDetails(index)"
                  >
                    <div>
                      <span :class="getSeverityBadgeClass(issue.severity)" class="badge me-2">
                        {{ issue.severity }}
                      </span>
                      <strong>{{ issue.message }}</strong>
                    </div>
                    <i 
                      :class="{
                        'bi bi-chevron-down': !expandedIssues[index],
                        'bi bi-chevron-up': expandedIssues[index]
                      }" 
                      class="ms-2"
                    ></i>
                  </div>
                  
                  <div v-if="expandedIssues[index]" class="mt-3 p-3 bg-light rounded">
                    <div class="row">
                      <div class="col-md-6">
                        <p><strong>File:</strong> {{ issue.component.replace('library-management-system:', '') }}</p>
                        <p><strong>Line:</strong> {{ issue.line }}</p>
                        <p><strong>Rule:</strong> {{ issue.rule }}</p>
                        <p><strong>Type:</strong> {{ issue.type }}</p>
                      </div>
                      <div class="col-md-6">
                        <p><strong>Status:</strong> {{ issue.status }}</p>
                        <p><strong>Effort:</strong> {{ issue.effort }}</p>
                        <p><strong>Created:</strong> {{ formatDate(issue.creationDate) }}</p>
                        <p><strong>Updated:</strong> {{ formatDate(issue.updateDate) }}</p>
                      </div>
                    </div>
                    
                    <div v-if="issue.flows && issue.flows.length > 0" class="mt-3">
                      <h6>Duplications Found:</h6>
                      <ul class="list-group">
                        <li 
                          v-for="(flow, flowIndex) in issue.flows" 
                          :key="flowIndex" 
                          class="list-group-item"
                        >
                          <p v-for="(location, locIndex) in flow.locations" :key="locIndex">
                            Line {{ location.textRange.startLine }}: {{ location.msg }}
                          </p>
                        </li>
                      </ul>
                    </div>
                    
                    <div class="mt-3">
                      <span 
                        v-for="(tag, tagIndex) in issue.tags" 
                        :key="tagIndex" 
                        class="badge bg-secondary me-1"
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
        <!-- End of Issues Details Section -->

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

.animate-hover {
  transition: transform 0.3s ease-in-out, box-shadow 0.3s;
}

.animate-hover:hover {
  transform: scale(1.05);
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
}
.report-card {
  border-radius: 15px;
  border: none;
}

.metric-box {
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
  height: 100%;
}

.metric-icon {
  font-size: 2rem;
}

.status-section span {
  padding: 8px 20px;
  border-radius: 20px;
  font-weight: bold;
}

.cursor-pointer {
  cursor: pointer;
}

.issues-section {
  margin-bottom: 20px;
}

.list-group-item {
  transition: all 0.3s ease;
}

.list-group-item:hover {
  background-color: #f8f9fa;
}

.badge {
  font-size: 0.8em;
  padding: 5px 10px;
}
</style>