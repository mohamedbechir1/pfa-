import { createRouter, createWebHistory } from 'vue-router';
import Home from '@/views/Home.vue';
import Login from '@/components/Login.vue';
import GitHubCallback from '@/components/GitHubCallback.vue';
import Repositories from '@/views/Repositories.vue';
const routes = [
    { 
        path: '/',
         component: Home
    },
    {
        path:'/login',
        component:Login
    }
    ,  
    {
     path: '/github/callback',
     component: GitHubCallback
     },
     {
        path:'/repos',
        name:'repos',
        component:Repositories
     }

];

const router = createRouter({
    history: createWebHistory(),
    routes,
  });

  export default router;
