import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export default {

    
    async getReportsByUser(username) {
        try {

            const response = await axios.get(`${API_URL}/reports/user/${username}`);

          console.log(response.data) ;

            return response.data ;  

        } catch (error) {
          console.error("Erreur lors de la récupération du statut Jenkins:", error.message);
          throw error;
        }
      } ,

      async createReport(report)
      {
        try{
            const response = await axios.post(`${API_URL}/report`, report);
            return response.data ;
        }
        catch(error)
        {
            console.log(error) ;
        }
      },

      async getReportById(id)
      {
        try{
            const response = await axios.get(`${API_URL}/reports/${id}`);
            return response.data ;
        }
        catch(error)
        {
            console.log(error) ;
        }
      },
      async getReportByRepo(repo) {
        try {

            const response = await axios.get(`${API_URL}/reports?repoName=${repo}`);

          console.log(response.data) ;

            return response.data ;  

        } catch (error) {
          console.error("Erreur lors de la récupération du statut Jenkins:", error.message);
          throw error;
        }
      } 

};