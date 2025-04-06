<template>
  <div class="container mt-5">
    <h2 class="text-center mb-5 text-dark fw-bold">Github Repositories</h2>

    <!-- Loading Spinner -->
    <div v-if="loading" class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="alert alert-danger text-center mb-4" role="alert">
      {{ error }}
    </div>

    <!-- Repositories Table -->
    <div v-if="repos.length > 0" class="table-responsive">
      <table class="table table-hover align-middle shadow-sm rounded-3">
        <thead class="table-dark">
          <tr>
            <th>Repository</th>
            <th>Language</th>
            <th>---</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(repo) in repos" :key="repo.id">
            <td>
              <router-link
                :to="{ name: 'repoDetails', params: { repoName: repo.name } }"
                class="repo-link text-primary fw-bold"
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
                class="btn btn-sm btn-outline-primary rounded-pill"
              >
                <i class="bi bi-eye"></i> View
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- No Repositories Message -->
    <div v-if="repos.length === 0 && !loading" class="text-center mt-4">
      <p class="text-muted">No repositories found. Please add some repositories to get started.</p>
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
  color: #007bff; /* Blue color for repository name */
  transition: color 0.3s ease, transform 0.3s ease;
}

.repo-link:hover {
  color: #0056b3; /* Darker blue for hover effect */
  transform: translateX(5px);
}

.table {
  border-collapse: separate;
  border-spacing: 0 1rem;
}

.table th {
  background-color: #343a40;
  color: #fff;
  font-weight: 600;
}

.table td {
  font-size: 1.1rem;
}

.table-hover tbody tr:hover {
  background-color: #f1f3f5;
  cursor: pointer;
}

.table-responsive {
  max-height: 800px;
  overflow-y: auto;
  margin-top: 2rem;
}

.alert {
  background-color: #f8d7da;
  border-color: #f5c6cb;
  color: #721c24;
}

.btn-outline-primary {
  color: #007bff;
  border-color: #007bff;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.btn-outline-primary:hover {
  background-color: #007bff;
  color: #fff;
}

h2 {
  color: #000000; /* Dark color for title */
  font-weight: 700;
}

.text-muted {
  font-size: 1.1rem;
  color: #6c757d;
}
</style>
