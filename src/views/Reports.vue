<template>
    <div class="reports-container d-flex justify-content-center">
      <div class="card shadow p-4 reports-card">
  
        <h4 class="mb-4">Reports</h4>
  
        <div class="mb-3">
          <label for="reportType" class="form-label">Filtrer par type :</label>
          <select id="reportType" v-model="selectedType" @change="filterReports" class="form-select">
            <option value="">Tous les types</option>
            <option v-for="type in uniqueTypes" :key="type" :value="type">
              {{ type }}
            </option>
          </select>
        </div>
  
        <div class="table-responsive">
          <table class="table table-striped">
            <thead>
              <tr>
                <th>Repository Name</th>
                <th>Date</th>
                <th>Status Analyse</th>
                <th>---</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="report in reports" :key="report.id">
                <td>{{ report.repoName }}</td>
                <td>{{ formatDate(report.updatedAt) }}</td>
                <td>{{ report.reportQuality?.projectStatus?.status || 'N/A' }}</td>
                <td>
                  <button class="btn btn-primary btn-sm" @click="viewReport(report._id)">Voir</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
  
      
  
      </div>
    </div>
  </template>
  
  <script>
import reportService from '@/services/reportService';

  export default {
    data() {
      return {
        reports: [], 
        selectedType: '',
        currentPage: 1,
        itemsPerPage: 10,
      };
    },
   
    methods: {
      formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString();
      },
      filterReports() {
        this.currentPage = 1;
      },
      viewReport(id) {
        this.$router.push(`/reportDetails/${id}`);
      },
      async fetchReports() {
        try{
            const username = localStorage.getItem('username') ;
            console.log(username) ;
            this.reports = await reportService.getReportsByUser(username) ;
            console.log(this.reports) ;
        }
        catch(error)
        {
            console.log(error) ;
        }
      }
    },
    mounted() {
      this.fetchReports();
    }
  };
  </script>
  
  <style scoped>
  .reports-container {
    padding: 20px;
    margin-top: 70px;
    min-height: 100vh;
    background-color: #f8f9fa;
  }
  
  .reports-card {
    background: white;
    border-radius: 10px;
    width: 100%;
    max-width: 1200px;
  }
  
  /* Table responsive */
  .table-responsive {
    overflow-x: auto;
  }
  
  .btn-primary {
    background: linear-gradient(135deg, #71b7e6, #8731ac);
    border: none;
  }
  
  .btn-primary:hover {
    background: linear-gradient(-135deg, #4e8ab3, #a28aac);
    border: none;
  }
  
  @media (max-width: 576px) {
    .reports-card {
      padding: 15px !important;
    }
  
    .form-label,
    .form-select,
    .btn-primary,
    table th,
    table td {
      font-size: 14px;
    }
  
    table th,
    table td {
      white-space: nowrap;
    }
  }
  </style>
  