<template>
    <div class="container mt-5">
      <h2 class="text-center mb-5">Manual Test: Enter GitHub Repo URL</h2>
  
      <!-- Error Message -->
      <div v-if="error" class="alert alert-danger text-center mb-4" role="alert">
        {{ error }}
      </div>
  
      <!-- Loading Spinner -->
      <div v-if="loading" class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>
  
      <!-- Form to Input GitHub Repository URL -->
      <div v-else>
        <form @submit.prevent="startAnalysis" class="form-inline">
          <div class="mb-3">
            <label for="repoUrl" class="form-label d-block text-start mb-2">GitHub Repository URL</label>
            <input
              type="url"
              id="repoUrl"
              v-model="repoUrl"
              class="form-control form-input-lg"
              placeholder="https://github.com/username/repository"
              required
            />
          </div>
  
          <button type="submit" class="btn primary-btn mt-3">Start analyse Repo</button>
        </form>
  
        <!-- Displaying Repository Info -->
        <div v-if="repo" class="repo-details mt-5">
          <section class="repo-header mb-5">
            <h1 class="repo-title">{{ repo.name }}</h1>
            <p class="repo-description">{{ repo.description || 'No description available' }}</p>
          </section>
  
          <section class="repo-info mb-5">
            <h3 class="section-title">Repository Information</h3>
            <p><strong>Owner:</strong> {{ repo.owner.login }}</p>
            <p><strong>Visibility:</strong> {{ repo.visibility }}</p>
            <p><strong>Language:</strong> {{ repo.language }}</p>
            <p><strong>Created at:</strong> {{ new Date(repo.created_at).toLocaleDateString() }}</p>
            <p><strong>Last pushed:</strong> {{ new Date(repo.pushed_at).toLocaleDateString() }}</p>
          </section>
  
          <section class="repo-actions mb-5">
            <h3 class="section-title">What do you want to do?</h3>
            <div class="action-buttons">
              <router-link :to="{ name: 'analyse', params: { repoName: repo.name } }" class="btn primary-btn">
                Analyse Repository
              </router-link>
              <a :href="repo.html_url" target="_blank" class="btn primary-btn">
                View on GitHub
              </a>
            </div>
          </section>

        </div>
      </div>

      <h4>{{ analysisStatus }}</h4>

      <ReportAnalyse :project="repoName" v-if="showReport" />

    


    </div>
  </template>
  
  <script>

import jenkinsService from '@/services/jenkinsService';
  import sonarqubeService from '@/services/sonarqubeService';
  import ReportAnalyse from "@/components/ReportAnalyse.vue";


  export default {
    components:{
      ReportAnalyse,
    },
    data() {
      return {
        repoUrl: '',
        repo: null,
        loading: false,
        error: null,
        analysisStatus: 'En attente...',
        repoName:'',
        showReport:false
        
      };
    },
    methods: {
      async startAnalysis() {
        this.loading = true;
        this.error = null;
        this.repo = null;
  
        const regex = /https:\/\/github.com\/([^/]+)\/([^/]+)/;
        const match = this.repoUrl.match(regex);
  
        if (!match) {
          this.error = 'Invalid GitHub repository URL';
          this.loading = false;
          return;
        }
  
        const username = match[1];
         this.repoName = match[2];

        try { 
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

            await this.runJob(this.repoName);
            this.analysisStatus = 'En cours de test...';


        } catch (error) {
          console.error('Error fetching repository', error);
          this.error = 'Error fetching repository';
        } finally {
          this.loading = false;
        }
      },
      

      async runJob(repoName)
      {

        try{
          
          await jenkinsService.runJenkinsJob(this.repoUrl,repoName) ;

                const pollStatus = async () => {
                try {
                  const buildStatus = await jenkinsService.getJobStatus(repoName);
                  console.log('Statut du job Jenkins:', buildStatus.status);

                  if (buildStatus.status === 'SUCCESS') {
                    this.analysisStatus = 'Succès ';
                    this.showReport=true ;
                    return; 
                  } else if (buildStatus.status === 'FAILURE') {
                    this.analysisStatus = 'Échec ';
                    return; 
                  } else {
                    this.analysisStatus = 'En cours de test...';
                    setTimeout(pollStatus, 3000); 
                  }
                } catch (error) {
                  console.error('Erreur lors du polling:', error);
                  this.analysisStatus = 'Erreur ';
                }
                setTimeout(pollStatus, 2000); 

              };

                await new Promise(resolve => setTimeout(resolve, 8000));
                pollStatus();
             

        }
        catch(error)
        {
          console.log(error) ;
        }
      } ,

      


    },
  };
  </script>
  
  <style scoped>
  .container {
    padding: 2rem;
  }
  
  .form-input-lg {
    font-size: 1.2rem;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    border: 2px solid #ced4da;
    transition: border-color 0.3s, box-shadow 0.3s;
  }
  
  .form-input-lg:focus {
    border-color: #1b6ad1;
    box-shadow: 0 0 8px rgba(27, 106, 209, 0.3);
    outline: none;
  }
  
  .repo-details {
    padding: 2rem;
    animation: fadeIn 0.5s ease-in-out;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .repo-title {
    font-size: 2.5rem;
    font-weight: bold;
    color: #333;
    margin-bottom: 0.5rem;
  }
  
  .repo-description {
    font-size: 1.2rem;
    color: #666;
  }
  
  .repo-info {
    background-color: #f8f9fa;
    border-radius: 8px;
    padding: 1.5rem;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }
  
  .repo-info p {
    font-size: 1.1rem;
    color: #555;
  }
  
  .section-title {
    font-size: 1.8rem;
    font-weight: bold;
    color: #333;
    margin-bottom: 1rem;
  }
  
  .action-buttons {
    display: flex;
    gap: 1rem;
    margin-top: 1rem;
  }
  
  .btn {
    padding: 0.75rem 1.25rem;
    font-size: 1rem;
    text-transform: uppercase;
    border-radius: 25px;
    transition: background-color 0.3s, transform 0.3s;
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

  h4{
    padding: 50px;
  }
  </style>