<template>
    <div class="container mt-5">
      <h2>Login</h2>
      <button class="btn btn-primary" @click="loginWithGitHub">Login with GitHub</button>
    </div>
  </template>
  
  <script>

  
  export default {
    methods: {
      loginWithGitHub() {
        window.location.href = 'http://localhost:3000/api/auth/github'; 
      }
    }
  }
  </script>
  
  <style scoped>
  /* Custom styles */
  </style>
  