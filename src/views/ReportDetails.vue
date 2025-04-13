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
  
          <!-- Quality Status -->
          <div class="status-section text-center mt-4">
            <h4 class="fw-bold">Statut Qualité</h4>
            <span :class="getStatusClass(reportQuality.status)">
              {{ reportQuality.status }}
            </span>
            <p class="mt-2 text-muted">
              Dernière analyse le {{ formatDate(reportQuality.period?.date) }}
            </p>
          </div>
  
          <!-- Download PDF -->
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
import sonarqubeService from "@/services/sonarqubeService";
  import html2pdf from "html2pdf.js";
  
  export default {

    props: ["reportId"],
  
    data() {
      return {
        reportData: null,
        reportQuality: null,
        severityData: null,
      };
    },
  
    computed: {
      orderedSeverities() {
        return ["blocker", "critical", "major", "minor", "info"];
      },
    },
  
    methods: {
      async getReport() {
        try {
          
            
        const report = await reportService.getReportById(this.reportId) ;
        console.log(report) ;
  
          this.reportData = report.reportData.component;
          this.reportQuality = report.reportQuality.projectStatus;
          this.severityData = report.severityData;
  
          
  
  
        } catch (error) {
          console.error("Erreur d'analyse :", error);
        }
      },
  
      getIcon(metric) {
        switch (metric) {
          case "coverage":
            return "bi bi-pie-chart-fill text-primary";
          case "complexity":
            return "bi bi-graph-up-arrow text-warning";
          case "ncloc":
            return "bi bi-file-earmark-code text-info";
          case "violations":
            return "bi bi-exclamation-triangle-fill text-danger";
          default:
            return "bi bi-question-circle";
        }
      },
  
      getSeverityIcon(severity) {
        switch (severity) {
          case "blocker":
            return "bi bi-x-octagon-fill text-danger";
          case "critical":
            return "bi bi-exclamation-octagon-fill text-warning";
          case "major":
            return "bi bi-exclamation-triangle-fill text-warning";
          case "minor":
            return "bi bi-info-circle-fill text-info";
          case "info":
            return "bi bi-lightbulb-fill text-secondary";
          default:
            return "bi bi-question-circle";
        }
      },
  
      getStatusClass(status) {
        switch (status) {
          case "OK":
            return "badge bg-success";
          case "ERROR":
            return "badge bg-danger";
          case "WARN":
            return "badge bg-warning text-dark";
          default:
            return "badge bg-secondary";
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
    },
  
    mounted() {
      this.getReport();
    },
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
  </style>
  