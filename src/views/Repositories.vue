<template>
  <div class="container mt-5">
    <h2 class="text-center mb-4">Repositories</h2>

    <div v-if="loading" class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-if="error" class="alert alert-danger text-center" role="alert">
      {{ error }}
    </div>

    <div v-if="repos.length > 0" class="table-responsive">
      <table class="table table-striped table-hover align-middle">
        <thead class="table-dark">
          <tr>
            <th>#</th>
            <th>Repository</th>
            <th>Language</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(repo, index) in repos" :key="repo.id">
            <td>{{ index + 1 }}</td>
            <td>
              <router-link
                :to="{ name: 'repoDetails', params: { repoName: repo.name } }"
                class="repo-link"
              >
                {{ repo.name }}
              </router-link>
            </td>
            <td>
              <span class="badge bg-secondary">
                {{ repo.language || 'N/A' }}
              </span>
            </td>
            <td>
              <router-link
                :to="{ name: 'repoDetails', params: { repoName: repo.name } }"
                class="btn btn-sm btn-outline-primary"
              >
                <i class="bi bi-eye"></i> View
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="repos.length === 0 && !loading" class="text-center">
      <p>No repositories found.</p>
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
.repo-link {
  text-decoration: none;
  font-weight: bold;
  color: #0d6efd;
}
.repo-link:hover {
  text-decoration: underline;
}
</style>
