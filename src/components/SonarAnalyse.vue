<template>
    <div class="container mt-5">
      <div class="card shadow-lg p-4 sonar-card">
        <h2 class="text-center mb-4">SAST Analysis</h2>
        
        <form >
          <div class="mb-3">
            <label class="form-label fw-bold">Repository Name:</label>
            <input type="text" class="form-control" :value="repoName" readonly>
          </div>
  
          <div class="mb-3">
            <label for="sonarProject" class="form-label fw-bold">Sonar Project Name:</label>
            <input 
              type="text" 
              id="sonarProject" 
              class="form-control" 
              v-model="sonarProjectName"
              placeholder="Enter SonarQube project name" 
              required
            >
          </div>
  
          <div class="text-center">
            <button @click="startAnalysis" class="btn btn-primary animate-hover">
              Start Analysis
            </button>
          </div>
        </form>
      </div>
    </div>
  </template>
  
  <script>
import sonarqubeService from '@/services/sonarqubeService';

  export default {
    props: ['repoName'],  
    data() {
      return {
        sonarProjectName: ''  
      };
    },
    methods: 
    {


     async startAnalysis() {
        
        try{
           const response = await sonarqubeService.login() ;
            console.log(response) ;

            const authToken = response.authToken ;

            const projects = await sonarqubeService.getSonarQubeProjects(authToken) ;

            console.log(projects) ;
        }
        catch(error)
        {
            console.log(error) ;
        }
        
        
      } 
    }
  };
  </script>
  
  <style scoped>
  .sonar-card {
    max-width:900px;
    max-height: 650px;
    margin: auto;
    border-radius: 12px;
    background: #fff;
  }
  
  .form-control {
    border-radius: 8px;
  }
  
  .animate-hover {
    transition: transform 0.3s ease-in-out, box-shadow 0.3s;
  }
  
  .animate-hover:hover {
    transform: scale(1.05);
    box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
  }
  </style>
  