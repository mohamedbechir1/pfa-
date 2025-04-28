<template>
    <div class="container mt-5">
      <div class="card shadow-lg p-4 sonar-card">
        <h2 class="text-center mb-4">Analyse your code !</h2>
        
        <form >
          <div class="mb-3">
            <label class="form-label fw-bold">Repository Name:</label>
            <input type="text" class="form-control" :value="repoName" readonly>
          </div>
  
         
  
         
        </form>

        <div class="text-center">
            <button @click="startAnalysis" class="btn primary-btn animate-hover">
              Start Analysis
            </button>
          </div>


          <p class="text-center fw-bold mt-3">{{ jobStatus }}</p>


            <div class="text-center mt-4"  v-if="jobStatus=='Terminé avec succès' ">
              <div class="alert alert-success fw-semibold" role="alert">
                 Analyse terminée avec succès. Vous pouvez maintenant consulter le rapport !
              </div>

              <button @click="showReport" class="btn btn-outline-primary btn-lg mt-2">
                <i class="bi bi-file-earmark-bar-graph-fill me-2"></i> Voir le rapport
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

          
        // 
      
        let dataSnyk = await  this.getSnykReport() ;
        console.log(dataSnyk) ;

       const report  = {
              username: localStorage.getItem("username"),
              repoName: this.repoName,
              reportData: metrics,
              reportQuality: quality,
              severityData: severity,
              reportSnyk:dataSnyk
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
    max-width:1200px;
    max-height: 850px;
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

  .primary-btn {
    background: linear-gradient(to right, #be79df, #1b6ad1);
    color: white;
    border: none;
  }
  
  .primary-btn:hover {
    background: linear-gradient(to right, #a75ad4, #386eb4);
    transform: translateY(-2px);
  }
  
  </style>
  