import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export default {

async login()
{
    try{
       const response = await axios.post(`${API_URL}/login`) ;
       return response.data ;

    }
    catch(error)
    {
        console.log(error) ;
    }
}
 ,
 async getSonarQubeProjects(token)
 {
    try{
        const response = await axios.get(`${API_URL}/projets?authToken=${token}`) ;
        return response.data ;
    }
    catch(error)    
    {
        console.log(error) ;
    }
 }

,

 async getProjectAnalyses(token , project)
 {
    try{
        const response = await axios.get(`${API_URL}/project-analyses?authToken=${token}&project=${project}`) ;
        return response.data ;
    }
    catch(error)
    {
        console.log(error) ;
    }
 }
 ,
 async getAnalysis(token , projectKey)
 {
    try{
        const response = await axios.get(`${API_URL}/analysis?authToken=${token}&projectKey=${projectKey}`);
        return response.data ;
    }
    catch(error)
    {
        console.log(error) ;
    }
 } ,

 async isPassed(token , projectKey)
 {
    try{
        const response = await axios.get(`${API_URL}/isPassed?authToken=${token}&projectKey=${projectKey}`) ;
        return response.data ;
    }
    catch(error)
    {
        console.log(error) ;
    }
 } ,


 async  createSonarProject(authToken, repoName) {
    if (!authToken || !repoName) {
        throw new Error('Missing authToken or repoName');
    }

    const params = {
        name: repoName,
        project: repoName
    };

    try {
        const response = await axios.post(
            `${API_URL}/create-project?authToken=${authToken}`,
            params
        );

        console.log(' Project created:', response.data);
        return response.data;
    } catch (error) {
        console.error(' Failed to create project:', error.response?.data || error.message);
        throw error;
    }
} ,

async getSeverity(authToken , project)
{
    if (!authToken || !project) {
        throw new Error('Missing authToken or repoName');
    }

    try{
        const response = await axios.get(`${API_URL}/severity-count?authToken=${authToken}&componentKeys=${project}`) ;
        return response.data ;
    }
    catch(error)
    {
        console.log(error) ;
    }
},


async getCodeIssues(authToken, project)
{
    if (!authToken || !project) {
        throw new Error('Missing authToken or repoName');
    }
    try{
        const response = await axios.get(`${API_URL}/issues?authToken=${authToken}&componentKeys=${project}`) ;
        return response.data ;
    }
    catch(error)
    {
        console.log(error) ;
    }

}




} ;

