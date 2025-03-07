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
  
         
        </form>

        <div class="text-center">
            <button @click="startAnalysis" class="btn btn-primary animate-hover">
              Start Analysis
            </button>
          </div>


          <p class="text-center fw-bold mt-3">{{ jobStatus }}</p>

          
      </div>
    </div>
  </template>
  
  <script>
import jenkinsService from '@/services/jenkinsService';
import sonarqubeService from '@/services/sonarqubeService';

  export default {
    props: ['repoName'],  
    data() {
      return {
        sonarProjectName: ''  ,
        jobStatus: 'En attente...'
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

            console.log(projects.components) ;

            await this.runJob();

        }
        catch(error)
        {
            console.log(error) ;
        }
        
        
      }  ,

      async runJob()
      {
        try{
          const username = localStorage.getItem("username") ;
          const url_github = "https://github.com/"+username+"/"+this.repoName ;
          console.log(url_github) ;
          console.log(this.sonarProjectName) ;
          await jenkinsService.runJenkinsJob(url_github,this.sonarProjectName) ;

          setTimeout(() => {
            this.checkJobStatus();
          }, 5000);


        }
        catch(error)
        {
          console.log(error) ;
        }
      } ,
      async checkJobStatus() {
        try {
            const jobName = this.sonarProjectName; 


                const interval = setInterval(async () => {
                    try {
                        let response = await jenkinsService.getJobStatus();
                        console.log("Statut récupéré:", response.status); 

                        if (response.status === 'SUCCESS') {
                            this.jobStatus = 'Terminé avec succès';
                        } else if (response.status === 'FAILURE') {
                            this.jobStatus = 'Échec du job';
                        } else {
                            this.jobStatus = 'En cours d\'exécution...';
                        }
                    } catch (error) {
                        console.error("Erreur lors de la récupération du statut Jenkins:", error);
                        this.jobStatus = 'Erreur lors de la récupération du statut';
                        clearInterval(interval); 
                    }
                }, 2000); 
            } catch (error) {
                console.log(error);
                this.jobStatus = 'Erreur lors de la récupération du statut';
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
  