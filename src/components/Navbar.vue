<template>
    <div>
      <nav class="navbar navbar-expand-lg navbar-dark bg-secondary shadow-sm">
        <a class="navbar-brand" href="/">Testy Platform</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item" v-if="!isLoggedIn">
              <button class="btn btn-light me-2" @click="login">Login</button>
            </li>
            <li class="nav-item" v-if="isLoggedIn">
              <span class="navbar-text me-2">Welcome, {{ username }}</span>
            </li>
            <li class="nav-item" v-if="isLoggedIn">
              <button class="btn btn-danger" @click="logout">Logout</button>
            </li>
          </ul>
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
  }
  .navbar-brand {
    font-weight: bold;
    font-size: 1.5rem;
  }
  .nav-item .btn {
    font-size: 1rem;
  }
  .navbar-text {
    font-size: 1.1rem;
    font-weight: 500;
  }
  </style>
  