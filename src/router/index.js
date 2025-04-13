import { createRouter, createWebHistory } from 'vue-router';
import Home from '@/views/Home.vue';
import Login from '@/components/Login.vue';
import GitHubCallback from '@/components/GitHubCallback.vue';
import Repositories from '@/views/Repositories.vue';
import RepoDetails from '@/views/RepoDetails.vue';
import Analyse from '@/views/Analyse.vue';
import ReportAnalyse from '@/components/ReportAnalyse.vue';
import ManualAnalyse from '@/components/ManualAnalyse.vue';
import Reports from '@/views/Reports.vue';
import ReportDetails from '@/views/ReportDetails.vue';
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
        component:Repositories,
        
     },
     {
        path: '/repo/:repoName',
        name: 'repoDetails',
        component: RepoDetails,
        props:true
      },
      {
        path:'/analyse/:repoName',
        name:'analyse',
        component:Analyse,
        props:true
      },
      {
        path:'/reportAnalyse/:project' , 
        name:"reportAnalyse" ,
        component:ReportAnalyse ,
        props:true
      },
      {
        path:'/manual_test',
        name:'manual_test',
        component:ManualAnalyse
      },
      {
        path:'/reports',
        name:'reports',
        component:Reports
      },
      {
        path:'/reportDetails/:reportId',
        name:"reportDetails",
        component:ReportDetails,
        props:true
      }
      

];

const router = createRouter({
    history: createWebHistory(),
    routes,
  });

  export default router;
