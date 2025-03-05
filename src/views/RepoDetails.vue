<template>
    <div class="container mt-5">
      <div v-if="loading" class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>
      <div v-else-if="repo" class="card shadow-lg repo-card">
        <div class="card-body">
          <h2 class="card-title">{{ repo.name }}</h2>
          <p class="card-text text-muted">{{ repo.description || 'No description available' }}</p>
          <ul class="list-group list-group-flush">
            <li class="list-group-item"><strong>Owner:</strong> {{ repo.owner.login }}</li>
            <li class="list-group-item"><strong>Visibility:</strong> {{ repo.visibility }}</li>
            <li class="list-group-item"><strong>Language:</strong> {{ repo.language }}</li>
            <li class="list-group-item"><strong>Created at:</strong> {{ new Date(repo.created_at).toLocaleDateString() }}</li>
            <li class="list-group-item"><strong>Last pushed:</strong> {{ new Date(repo.pushed_at).toLocaleDateString() }}</li>
          </ul>
          <div class="d-flex gap-2 mt-3">

            <router-link :to= "{name:'analyse', params:repoName}" class="btn btn-primary mt-3 ms-2 animate-hover" >Analyse Repository ?</router-link>
            <a :href="repo.html_url" target="_blank" class="btn btn-primary mt-3 animate-hover">View on GitHub</a>

            <router-link to="/repos" class="btn btn-secondary mt-3 ms-2 animate-hover">Back to Repos</router-link>
          
          </div>
        </div>
      </div>
      <div v-else class="alert alert-danger">Repository not found.</div>
    </div>
  </template>
  
  <script>
  import  githubService from '@/services/githubService';
  
  export default {
    props: [ 'repoName'],  
    data() {
      return {
        repo: null, 
        loading: true,  
        error: null  
      };
    },
    created() {
      this.fetchRepositoryByName();
    },
    methods: {
      async fetchRepositoryByName() {
        this.loading = true;
        this.error = null;
  
        try {
         
  
          const response = await githubService.getRepositories(localStorage.getItem('username')); 
          let repos = response.data;

          this.repo = repos.find(repo=>repo.name == this.repoName) ;
          console.log(this.repo) ;

        } catch (error) {
          console.error('Error fetching repositories', error);
          this.error = 'Error fetching repositories';
        } finally {
          this.loading = false;
        }
      },
      
    },
  };
  </script>
  
  <style scoped>
  .repo-card {
    max-width: 600px;
    margin: auto;
    border-radius: 12px;
    overflow: hidden;
  }
  
  .card-title {
    font-size: 1.8rem;
    font-weight: bold;
  }
  
  .card-text {
    font-size: 1.1rem;
  }
  
  .list-group-item {
    font-size: 1.1rem;
  }
  
  .animate-hover {
    transition: transform 0.3s ease-in-out, box-shadow 0.3s;
  }
  
  .animate-hover:hover {
    transform: scale(1.05);
    box-shadow: 0px 5px 8px rgba(0, 0, 0, 0.2);
  }
  </style>
  