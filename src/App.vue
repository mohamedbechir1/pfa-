<template>

<div id="app">
    <Navbar />
    <router-view />
</div>
</template>

<script >
import Navbar from './components/Navbar.vue';

export default {
  name: 'App',
  components: {
    Navbar
  },
  created()
  {
    const token = this.$route.query.token;
    if (token) {
        localStorage.setItem('token', token); 
        this.$router.push('/');
    }
  }
}
</script>


<style scoped>

</style>
