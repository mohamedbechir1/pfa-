<template>
    <div class="container mt-5">
      <h1>GitHub Callback</h1>
      <p>Processing GitHub authentication...</p>
    </div>
  </template>
  
  <script>
  import { authService } from '../services/authService';
  
  export default {
    async created() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
  
      if (code) {
        try {
          await authService.loginWithGitHub(code);
          this.$router.push('/'); 
        } catch (error) {
          console.error('Error during authentication', error);
          this.$router.push('/login'); 
        }
      }
    }
  };
  </script>
  
  <style scoped>
  </style>
  