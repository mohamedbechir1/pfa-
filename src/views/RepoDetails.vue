<template>
  <div class="container mt-5">
    <div v-if="loading" class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="repo" class="repo-details">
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
          <router-link to="/repos" class="btn btn-outline-secondary">
            Back to Repos
          </router-link>
        </div>
      </section>
    </div>

    <div v-else class="alert alert-danger">Repository not found.</div>
  </div>
</template>

<script>
import githubService from '@/services/githubService';

export default {
  props: ['repoName'],
  data() {
    return {
      repo: null,
      loading: true,
      error: null,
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

        this.repo = repos.find(repo => repo.name == this.repoName);
        console.log(this.repo);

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
.repo-details {
  padding: 2rem;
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
  background: linear-gradient(to right, #9057aa, #1b6ad1);
  color: white;
  border: none;
  font-weight: bold;

}

.primary-btn:hover {
  background: linear-gradient(to right, #a75ad4, #386eb4);
  transform: translateY(-2px);
  color: white;
  font-weight: bold;
}

.btn-outline-secondary {
  border-color: #6c757d;
  color: #6c757d;
  font-weight: bold;

}

.btn-outline-secondary:hover {
  background-color: #6c757d;
  color: white;
  font-weight: bold;

}
</style>
