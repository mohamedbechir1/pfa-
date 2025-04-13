<template>
  <div>
    <nav class="navbar navbar-expand-lg navbar-dark bg-secondary shadow-sm py-3">
      <div class="container">
        <a class="navbar-brand" href="/">Testy Platform</a>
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
              <router-link to="/" class="nav-link" exact-active-class="active-link">Home</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/about" class="nav-link" exact-active-class="active-link">About</router-link>
            </li>
            <li class="nav-item" v-if="isLoggedIn">
              <router-link to="/repos" class="nav-link" exact-active-class="active-link">Repositories</router-link>
            </li>
            <li class="nav-item" >
              <router-link to="/manual_test" class="nav-link" exact-active-class="active-link">Custom Analyse</router-link>
            </li>
            <li class="nav-item" >
              <router-link to="/reports" class="nav-link" exact-active-class="active-link">Reports</router-link>
            </li>
            <li class="nav-item" v-if="!isLoggedIn">
              <button class="btn btn-light me-2 animate-hover" @click="login">Login</button>
            </li>
            <li class="nav-item d-flex align-items-center" v-if="isLoggedIn">
              <span class="navbar-text me-3">Welcome, {{ username }}</span>
              <button class="btn btn-danger animate-hover" @click="logout">Logout</button>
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
  border-bottom: 2px solid #f8f9fa;
  transition: all 0.3s ease-in-out;
}

.navbar-brand {
  font-weight: bold;
  font-size: 1.6rem;
  transition: color 0.3s;
}

.navbar-brand:hover {
  color: #ffc107;
}

.nav-item {
  margin: 0 10px;
}

.nav-link {
  font-size: 1.1rem;
  font-weight: 500;
  transition: color 0.3s ease-in-out;
}

.nav-link:hover, .active-link {
  color: #ffc107 !important;
}

.animate-hover {
  transition: transform 0.3s ease-in-out, box-shadow 0.3s;

}

.animate-hover:hover {
  transform: scale(1.05);
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
}
</style>