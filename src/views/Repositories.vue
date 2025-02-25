<template>
    <div class="container mt-5">
      <h2>Repositories</h2>
  
      <div v-if="loading" class="text-center">
        <p>Loading...</p>
      </div>
  
      <div v-if="error" class="alert alert-danger" role="alert">
        {{ error }}
      </div>
  
      <div v-if="repos.length > 0">
        <ul class="list-group">

          <li v-for="repo in repos" :key="repo.id" class="list-group-item d-flex justify-content-between align-items-center">
            <router-link :to="{ name: 'repoDetails', params: { repoName: repo.name } }">
            {{ repo.name }}
          </router-link>

            <span class="badge bg-secondary">{{ repo.language }}</span>
          </li>
        </ul>
      </div>
    </div>
  </template>
  
  <script>
  import githubService from '@/services/githubService'; 
  
  export default {
    data() {
      return {
        repos: [],
        error: null,
        loading: false,
        
      };
    },
    created() {
      this.fetchRepositories();
    },
    methods: {
      async fetchRepositories() {
        this.loading = true;
        this.error = null;
  
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            this.error = 'You must be logged in to view repositories';
            this.loading = false;
            return;
          }
  
          const response = await githubService.getRepositories(localStorage.getItem('username')); 
          this.repos = response.data;
          console.log(this.repos) ;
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
  </style>
  