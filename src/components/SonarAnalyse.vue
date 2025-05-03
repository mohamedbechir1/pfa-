<template>
  <div class="container mt-5">
    <div class="card shadow-lg p-4 sonar-card">
      <h2 class="text-center mb-4 analysis-title">Analyze Your Code</h2>
      
      <form class="analysis-form">
        <div class="mb-4 form-group">
          <label class="form-label">Repository Name</label>
          <input type="text" class="form-control repo-input" :value="repoName" readonly>
        </div>
      </form>

      <div class="text-center action-section">
        <button @click="startAnalysis" class="btn analysis-btn animate-hover">
          <i class="bi bi-play-circle me-2"></i> Start Analysis
        </button>
      </div>

      <p class="text-center status-message">{{ jobStatus }}</p>

      <div class="text-center mt-4" v-if="jobStatus=='Terminé avec succès'">
        <div class="alert success-alert" role="alert">
          <i class="bi bi-check-circle-fill me-2"></i>
          Analysis completed successfully. You can now view the report!
        </div>

        <button @click="showReport" class="btn report-btn mt-3">
          <i class="bi bi-file-earmark-bar-graph-fill me-2"></i> View Report
        </button>
      </div>
    </div>
  </div>
</template>
  
  <script>
import jenkinsService from '@/services/jenkinsService';
import reportService from '@/services/reportService';
import sonarqubeService from '@/services/sonarqubeService';

  export default {
    props: ['repoName'],  
    data() {
      return {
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

            const exists = projects.components.some(project => project.key === this.repoName);

            

            if(!exists)
            {
              await sonarqubeService.createSonarProject(authToken , this.repoName ) ;
            }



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


          await jenkinsService.runJenkinsJob(url_github,this.repoName) ;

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

          const poll = async () => {
            try {
              const response = await jenkinsService.getJobStatus();
              console.log("Statut récupéré:", response.status);

              if (response.status === 'SUCCESS') {
                this.jobStatus = 'Terminé avec succès';
                jenkinsService.getReport();
                await this.saveAnalyse() ;
                return; 
              } else if (response.status === 'FAILURE') {
                this.jobStatus = 'Échec du job';
                return; 
              } else {
                this.jobStatus = 'En cours d\'exécution...';
              }
            } catch (error) {
              console.error("Erreur lors de la récupération du statut Jenkins:", error);
              this.jobStatus = 'Erreur lors de la récupération du statut';
              return; 
            }

            setTimeout(poll, 2000); 
          };

          await new Promise(resolve => setTimeout(resolve, 8000));

          poll();

        } catch (error) {
          console.log(error);
          this.jobStatus = 'Erreur lors de la récupération du statut';
        }
      },
      
     async saveAnalyse()
      {
        try{
        const response = await sonarqubeService.login() ;

        const authToken = response.authToken ;

        const metrics = await sonarqubeService.getAnalysis(
          authToken,
          this.repoName
        );
        const quality = await sonarqubeService.isPassed(
          authToken,
          this.repoName
        );
        const severity = await sonarqubeService.getSeverity(
          authToken,
          this.repoName
        );


        const issuesData = await sonarqubeService.getCodeIssues(authToken,this.repoName) ;

          
        // 
      
        let dataSnyk = await  this.getSnykReport() ;
        console.log(dataSnyk) ;

       const report  = {
              username: localStorage.getItem("username"),
              repoName: this.repoName,
              reportData: metrics,
              reportQuality: quality,
              severityData: severity,
              reportSnyk:dataSnyk,
              issuesData:issuesData
        };
     
          console.log(report) ;

          const createResponse = await reportService.createReport(report) ;

        }
        catch(error)
        {
          console.log(error) ;
        }

        

      },
      async getSnykReport() {
      try {
        const response = await jenkinsService.getReport();
        let reportSnyk = {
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
        return reportSnyk ;

      } catch (error) {
        console.error("Error fetching Snyk report:", error);
      }
    },


        showReport() {
          this.$router.push({
            name: 'reportAnalyse',
            params: { project: this.repoName }
          });
      }




    }
  };
  </script>
  
  <style scoped>
  .sonar-card {
    max-width: 800px;
    margin: auto;
    border-radius: 16px;
    background: #ffffff;
    border: none;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    padding: 2.5rem;
  }
  
  .analysis-title {
    font-size: 2rem;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 2rem;
    letter-spacing: -0.5px;
  }
  
  .analysis-form {
    padding: 0 1.5rem;
  }
  
  .form-group {
    margin-bottom: 1.5rem;
  }
  
  .form-label {
    font-size: 1rem;
    font-weight: 600;
    color: #4a5568;
    margin-bottom: 0.5rem;
    display: block;
  }
  
  .repo-input {
    padding: 0.75rem 1rem;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 1rem;
    background-color: #f8fafc;
    transition: all 0.3s ease;
  }
  
  .repo-input:focus {
    border-color: #a0bcf8;
    box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.2);
    background-color: white;
  }
  
  .action-section {
    margin: 2rem 0;
  }
  
  .analysis-btn {
    background: linear-gradient(135deg, #8e2de2, #4a00e0);
    color: white;
    border: none;
    padding: 0.75rem 2rem;
    font-size: 1.1rem;
    font-weight: 600;
    border-radius: 10px;
    box-shadow: 0 4px 15px rgba(74, 0, 224, 0.3);
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
  }
  
  .analysis-btn:hover {
    background: linear-gradient(135deg, #7d26d1, #3a00b8);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(74, 0, 224, 0.4);
  }
  
  .animate-hover {
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  }
  
  .status-message {
    font-size: 1.1rem;
    font-weight: 600;
    color: #4a5568;
    margin-top: 1rem;
    min-height: 1.5rem;
  }
  
  .success-alert {
    background-color: #f0fff4;
    border: 1px solid #c6f6d5;
    color: #2f855a;
    padding: 1rem 1.5rem;
    border-radius: 10px;
    font-size: 1.05rem;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    max-width: 90%;
    margin: 0 auto;
  }
  
  .report-btn {
    background: white;
    color: #4a00e0;
    border: 2px solid #4a00e0;
    padding: 0.75rem 2rem;
    font-size: 1.1rem;
    font-weight: 600;
    border-radius: 10px;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }
  
  .report-btn:hover {
    background: #4a00e0;
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(74, 0, 224, 0.3);
  }
  
  /* Responsive adjustments */
  @media (max-width: 768px) {
    .sonar-card {
      padding: 1.5rem;
    }
    
    .analysis-title {
      font-size: 1.75rem;
    }
    
    .analysis-btn, .report-btn {
      padding: 0.65rem 1.5rem;
      font-size: 1rem;
    }
    
    .analysis-form {
      padding: 0;
    }
  }
  </style>