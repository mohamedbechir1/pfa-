import axios from 'axios';

const API_URL = 'http://localhost:3000/api/jenkins';

export default {

    async runJenkinsJob(url, projetkey) {
        try {
            if (!url || !projetkey) {
                throw new Error("Les paramètres 'url' et 'projetkey' sont nécessaires");
            }

            const response = await axios.post(API_URL+"/run-job", {
                url: url,
                projetkey: projetkey
            });

            return response.data;
        } catch (error) {
            console.error("Erreur lors du déclenchement du job Jenkins:", error.message);
            throw error; 
        }
    } ,

    async getJobStatus() {
        try {
          const response = await axios.get(`${API_URL}/statusJob`  );

          console.log(response.data) ;

          return { status: response.data.status || "RUNNING" };
        } catch (error) {
          console.error("Erreur lors de la récupération du statut Jenkins:", error.message);
          throw error;
        }
      },

      async getReport() {
        
        try {
          const response = await axios.get(`${API_URL}/getSnykReport`);

          console.log(response.data) ;

          return response.data;  

        } 
        catch (error) {
          console.error('Erreur lors de la récupération du report :', error);
          throw error;  
        }
      },



};