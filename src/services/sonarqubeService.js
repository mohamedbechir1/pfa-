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
 }
} ;

