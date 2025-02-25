import axios from 'axios';

const API_URL = 'http://localhost:3000/api/github/repos';

export default {
  getRepositories(username) {
    return axios.get(API_URL, {
      params: { username }
    }).catch(error => {
      console.error("Erreur lors de la récupération des dépôts :", error);
      throw error; 
    });
  },
};
