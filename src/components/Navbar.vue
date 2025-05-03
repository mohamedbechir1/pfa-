<template>
  <div>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm py-2">
      <div class="container">
        <a class="navbar-brand" href="/">
          <i class="bi bi-shield-check me-2"></i>Testy Platform
        </a>
        <button 
          class="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
          aria-controls="navbarNav" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <router-link to="/" class="nav-link" exact-active-class="active">
                <i class="bi bi-house-door me-1"></i>Home
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/about" class="nav-link" exact-active-class="active">
                <i class="bi bi-info-circle me-1"></i>About
              </router-link>
            </li>
            <li class="nav-item" v-if="isLoggedIn">
              <router-link to="/repos" class="nav-link" exact-active-class="active">
                <i class="bi bi-github me-1"></i>Repositories
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/manual_test" class="nav-link" exact-active-class="active">
                <i class="bi bi-gear me-1"></i>Custom Analyse
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/reports" class="nav-link" exact-active-class="active">
                <i class="bi bi-file-earmark-bar-graph me-1"></i>Reports
              </router-link>
            </li>
            <li class="nav-item" v-if="!isLoggedIn">
              <button class="btn btn-outline-light me-2 login-btn" @click="login">
                <i class="bi bi-box-arrow-in-right me-1"></i>Login
              </button>
            </li>
            <li class="nav-item d-flex align-items-center" v-if="isLoggedIn">
              <span class="navbar-text me-3 welcome-text">
                <i class="bi bi-person-circle me-1"></i>Welcome, {{ username }}
              </span>
              <button class="btn btn-outline-danger logout-btn" @click="logout">
                <i class="bi bi-box-arrow-right me-1"></i>Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  </div>
</template>
  
  
  <script>
  export default {
    data() {
      return {
        token: null,
        username: null,
      };
    },
    computed: {
      isLoggedIn() {
        return localStorage.getItem('token') != null;
      },
    },
    created() {
      const urlParams = new URLSearchParams(window.location.search);
      const tokenFromUrl = urlParams.get('token');
      const usernameFromUrl = urlParams.get('username');
  
      if (tokenFromUrl && usernameFromUrl) {
        localStorage.setItem('token', tokenFromUrl);
        localStorage.setItem('username', usernameFromUrl);
  
        this.token = tokenFromUrl;
        this.username = usernameFromUrl;
      } else {
        this.token = localStorage.getItem('token');
        this.username = localStorage.getItem('username');
      }
    },
    methods: {
      login() {
        window.location.href = 'http://localhost:3000/api/auth/github';
      },
      logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        this.token = null;
        this.username = null;
        window.location.href = '/';
      },
    },
  };
  </script>
  
  <style scoped>
.navbar {
  background: linear-gradient(135deg, #2c3e50, #1a2639) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 0.5rem 1rem;
}

.navbar-brand {
  font-weight: 700;
  font-size: 1.5rem;
  letter-spacing: 0.5px;
  color: #fff;
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
}

.navbar-brand:hover {
  color: #4dabf7 !important;
  transform: translateY(-1px);
}

.nav-item {
  margin: 0 0.5rem;
  display: flex;
  align-items: center;
}

.nav-link {
  font-size: 1rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
  padding: 0.75rem 1rem;
  border-radius: 6px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
}

.nav-link:hover {
  color: #fff !important;
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

.nav-link.active {
  color: #fff !important;
  background-color: rgba(77, 171, 247, 0.2);
  font-weight: 600;
}

.login-btn,
.logout-btn {
  padding: 0.5rem 1rem;
  font-weight: 500;
  border-radius: 6px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
}

.login-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #fff;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.logout-btn:hover {
  background-color: rgba(220, 53, 69, 0.2);
  color: #fff;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.welcome-text {
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.95rem;
  display: flex;
  align-items: center;
}

.navbar-toggler {
  border: none;
  padding: 0.5rem;
}

.navbar-toggler:focus {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.2);
}

@media (max-width: 992px) {
  .nav-item {
    margin: 0.25rem 0;
  }
  
  .nav-link {
    padding: 0.75rem 1rem;
  }
  
  .login-btn,
  .logout-btn {
    width: 100%;
    margin: 0.5rem 0;
    justify-content: center;
  }
  
  .welcome-text {
    padding: 0.75rem 1rem;
    justify-content: center;
    width: 100%;
  }
}
</style>