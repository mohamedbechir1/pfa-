<template>
  <div class="container mt-5">
    <div class="repos-header text-center mb-5">
      <h2 class="repos-title">Your GitHub Repositories</h2>
      <p class="repos-subtitle">Manage and analyze your repositories</p>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="spinner-grow text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="loading-text">Loading your repositories...</p>
    </div>

    <div v-if="error" class="alert alert-custom alert-dismissible fade show" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>
      {{ error }}
      <button type="button" class="btn-close" @click="error = null"></button>
    </div>

    <div v-if="repos.length > 0" class="repos-card">
      <div class="table-container">
        <table class="repos-table">
          <thead>
            <tr>
              <th class="repo-col">Repository</th>
              <th class="lang-col">Language</th>
              <th class="visibility-col">Visibility</th>
              <th class="updated-col">Last Updated</th>
              <th class="action-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(repo) in repos" :key="repo.id" class="repo-row">
              <td class="repo-cell">
                <div class="repo-info">
                  <router-link
                    :to="{ name: 'repoDetails', params: { repoName: repo.name } }"
                    class="repo-name"
                  >
                    <i class="bi bi-git me-2"></i>{{ repo.name }}
                  </router-link>
                  <p class="repo-desc">{{ repo.description || 'No description' }}</p>
                </div>
              </td>
              <td class="lang-cell">
                <span v-if="repo.language" class="language-badge">
                  <span class="language-dot" :style="{ backgroundColor: getLanguageColor(repo.language) }"></span>
                  {{ repo.language }}
                </span>
                <span v-else class="language-badge na">N/A</span>
              </td>
              <td class="visibility-cell">
                <span :class="['visibility-badge', repo.visibility]">
                  <i :class="['bi', repo.visibility === 'public' ? 'bi-globe' : 'bi-lock']"></i>
                  {{ repo.visibility }}
                </span>
              </td>
              <td class="updated-cell">
                {{ formatDate(repo.updated_at) }}
              </td>
              <td class="action-cell">
                <div class="action-buttons">
                  <router-link
                    :to="{ name: 'repoDetails', params: { repoName: repo.name } }"
                    class="btn btn-view"
                  >
                    <i class="bi bi-eye-fill"></i> View
                  </router-link>
                  <a :href="repo.html_url" target="_blank" class="btn btn-github">
                    <i class="bi bi-github"></i> GitHub
                  </a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="repos.length === 0 && !loading" class="empty-state">
      <i class="bi bi-github empty-icon"></i>
      <h3 class="empty-title">No repositories found</h3>
      <p class="empty-text">Connect your GitHub account or create new repositories to get started</p>
      <a href="https://github.com/new" target="_blank" class="btn btn-primary empty-btn">
        <i class="bi bi-plus-circle"></i> Create Repository
      </a>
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
      languageColors: {
        'JavaScript': '#f1e05a',
        'Python': '#3572A5',
        'Java': '#b07219',
        'TypeScript': '#3178c6',
        'C++': '#f34b7d',
        'Ruby': '#701516',
        'PHP': '#4F5D95',
        'Go': '#00ADD8',
        'Swift': '#ffac45',
        'Kotlin': '#A97BFF'
      }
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
        this.error = 'Error fetching repositories. Please try again later.';
      } finally {
        this.loading = false;
      }
    },
    getLanguageColor(language) {
      return this.languageColors[language] || '#ccc';
    },
    formatDate(dateString) {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      return new Date(dateString).toLocaleDateString(undefined, options);
    }
  },
};
</script>

<style scoped>
.container {
  max-width: 1200px;
  padding: 0 20px;
}

.repos-header {
  margin-bottom: 3rem;
}

.repos-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #2d333b;
  margin-bottom: 0.5rem;
  background: linear-gradient(90deg, #2d333b, #3a4a5c);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.repos-subtitle {
  font-size: 1.1rem;
  color: #6e7781;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}

.spinner-grow {
  width: 3rem;
  height: 3rem;
}

.loading-text {
  margin-top: 1rem;
  color: #57606a;
  font-size: 1.1rem;
}

.alert-custom {
  background-color: #ffebe9;
  border-color: #ffcecb;
  color: #82071e;
  border-radius: 8px;
  padding: 1rem 1.5rem;
}

.repos-card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.table-container {
  overflow-x: auto;
}

.repos-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.repos-table thead {
  background-color: #f6f8fa;
}

.repos-table th {
  padding: 1rem 1.5rem;
  text-align: left;
  font-weight: 600;
  color: #57606a;
  border-bottom: 1px solid #d0d7de;
}

.repos-table td {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #eaeef2;
  vertical-align: middle;
}

.repo-col {
  width: 35%;
}

.lang-col {
  width: 15%;
}

.visibility-col {
  width: 15%;
}

.updated-col {
  width: 20%;
}

.action-col {
  width: 15%;
}

.repo-row:hover {
  background-color: #f6f8fa;
}

.repo-info {
  display: flex;
  flex-direction: column;
}

.repo-name {
  font-weight: 600;
  color: #0969da;
  text-decoration: none;
  display: flex;
  align-items: center;
  margin-bottom: 0.25rem;
  transition: color 0.2s;
}

.repo-name:hover {
  color: #0a4da8;
  text-decoration: underline;
}

.repo-desc {
  color: #57606a;
  font-size: 0.9rem;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.language-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  background-color: #f6f8fa;
  color: #24292f;
  font-size: 0.85rem;
  font-weight: 500;
}

.language-badge.na {
  color: #6e7781;
}

.language-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 0.5rem;
}

.visibility-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.visibility-badge.public {
  background-color: #e6f7ff;
  color: #0366d6;
}

.visibility-badge.private {
  background-color: #ffeef0;
  color: #d73a49;
}

.visibility-badge i {
  margin-right: 0.25rem;
  font-size: 0.9rem;
}

.updated-cell {
  color: #57606a;
  font-size: 0.9rem;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn {
  padding: 0.5rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 500;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  transition: all 0.2s;
}

.btn i {
  margin-right: 0.25rem;
}

.btn-view {
  background-color: #f6f8fa;
  color: #24292f;
  border: 1px solid #d0d7de;
}

.btn-view:hover {
  background-color: #eaeef2;
  border-color: #afb8c1;
}

.btn-github {
  background-color: #24292f;
  color: #ffffff;
  border: 1px solid #24292f;
}

.btn-github:hover {
  background-color: #2d333b;
  border-color: #2d333b;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  background-color: #f6f8fa;
  border-radius: 12px;
  margin-top: 2rem;
}

.empty-icon {
  font-size: 3rem;
  color: #6e7781;
  margin-bottom: 1.5rem;
}

.empty-title {
  font-size: 1.5rem;
  color: #24292f;
  margin-bottom: 0.5rem;
}

.empty-text {
  color: #57606a;
  margin-bottom: 1.5rem;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.empty-btn {
  padding: 0.75rem 1.5rem;
  font-weight: 500;
}

@media (max-width: 768px) {
  .repos-title {
    font-size: 2rem;
  }
  
  .repos-table th, 
  .repos-table td {
    padding: 0.75rem 1rem;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>