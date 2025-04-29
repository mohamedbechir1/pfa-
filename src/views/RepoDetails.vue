<template>
  <div class="container mt-5">
    <div v-if="loading" class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="repo" class="repo-container">
      <div class="repo-main-content">
        <section class="repo-header mb-5">
          <h1 class="repo-title">{{ repo.name }}</h1>
          <p class="repo-description">{{ repo.description || 'No description available' }}</p>
        </section>

        <section class="repo-info mb-5">
          <h3 class="section-title">Repository Information</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Owner:</span>
              <span class="info-value">{{ repo.owner.login }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Visibility:</span>
              <span class="info-value">{{ repo.visibility }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Language:</span>
              <span class="info-value">{{ repo.language }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Created at:</span>
              <span class="info-value">{{ new Date(repo.created_at).toLocaleDateString() }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Last pushed:</span>
              <span class="info-value">{{ new Date(repo.pushed_at).toLocaleDateString() }}</span>
            </div>
          </div>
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

      <div class="repo-analyses">
        <h3 class="section-title">Recent Analyses</h3>
        <div v-if="analyses.length > 0" class="analyses-list">
          <div v-for="analysis in analyses" :key="analysis.id" class="analysis-item">
            <div class="analysis-date">{{ new Date(analysis.createdAt).toLocaleString() }}</div>
            <router-link :to="{ name: 'reportDetails', params: { reportId: analysis._id } }" class="analysis-link">
              View Details
            </router-link>
          </div>
        </div>
        <div v-else class="no-analyses">
          No analyses available for this repository
        </div>
      </div>
    </div>

    <div v-else class="alert alert-danger">Repository not found.</div>
  </div>
</template>

<script>
import githubService from '@/services/githubService';
import reportService from '@/services/reportService';

export default {
  props: ['repoName'],
  data() {
    return {
      repo: null,
      analyses: [],
      loading: true,
      error: null,
    };
  },
  created() {
    this.fetchRepositoryByName();
    this.fetchAnalyses();
  },
  methods: {
    async fetchRepositoryByName() {
      this.loading = true;
      this.error = null;

      try {
        const response = await githubService.getRepositories(localStorage.getItem('username'));
        let repos = response.data;
        this.repo = repos.find(repo => repo.name == this.repoName);
      } catch (error) {
        console.error('Error fetching repositories', error);
        this.error = 'Error fetching repositories';
      } finally {
        this.loading = false;
      }
    },
    async fetchAnalyses() {
      try {
        const response = await reportService.getReportByRepo(this.repoName);
        this.analyses = response.slice(0, 5);
      } catch (error) {
        console.error('Error fetching analyses', error);
      }
    },
  },
};
</script>

<style scoped>
.repo-container {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  align-items: start;
}

.repo-main-content {
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.repo-analyses {
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 1rem;
}

.repo-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.repo-description {
  font-size: 1.2rem;
  color: #7f8c8d;
  line-height: 1.6;
}

.repo-info {
  padding: 1.5rem;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-weight: 600;
  color: #34495e;
  font-size: 0.9rem;
}

.info-value {
  color: #555;
  font-size: 1rem;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 1.5rem;
  position: relative;
  padding-bottom: 0.5rem;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 50px;
  height: 3px;
  background: linear-gradient(to right, #9057aa, #1b6ad1);
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  text-transform: uppercase;
  border-radius: 8px;
  transition: all 0.3s ease;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.primary-btn {
  background: linear-gradient(to right, #9057aa, #1b6ad1);
  color: white;
  border: none;
  box-shadow: 0 4px 15px rgba(144, 87, 170, 0.3);
}

.primary-btn:hover {
  background: linear-gradient(to right, #a75ad4, #386eb4);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(144, 87, 170, 0.4);
}

.btn-outline-secondary {
  border: 2px solid #6c757d;
  color: #6c757d;
  background: transparent;
}

.btn-outline-secondary:hover {
  background-color: #6c757d;
  color: white;
}

.analyses-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.analysis-item {
  padding: 1rem;
  border-radius: 8px;
  background: #f8f9fa;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.5rem;
  align-items: center;
}

.analysis-date {
  font-size: 0.85rem;
  color: #7f8c8d;
  grid-column: 1 / -1;
}

.analysis-status {
  font-weight: 600;
  font-size: 0.9rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.analysis-status.completed {
  color: #27ae60;
  background-color: rgba(39, 174, 96, 0.1);
}

.analysis-status.failed {
  color: #e74c3c;
  background-color: rgba(231, 76, 60, 0.1);
}

.analysis-status.pending {
  color: #f39c12;
  background-color: rgba(243, 156, 18, 0.1);
}

.analysis-link {
  color: #3498db;
  font-size: 0.85rem;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s;
}

.analysis-link:hover {
  color: #2980b9;
  text-decoration: underline;
}

.no-analyses {
  color: #7f8c8d;
  font-style: italic;
  text-align: center;
  padding: 1rem;
}

@media (max-width: 992px) {
  .repo-container {
    grid-template-columns: 1fr;
  }
  
  .repo-analyses {
    position: static;
  }
}

@media (max-width: 576px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
    text-align: center;
  }
}
</style>