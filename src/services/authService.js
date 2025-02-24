
import axios from 'axios';

export const authService = {
  async loginWithGitHub(code) {
    try {
      const response = await axios.get(`http://localhost:3000/api/auth/github/callback?code=${code}`); 
      const token = response.data.token;
      
      localStorage.setItem('token', token);

      return response.data;
    } catch (error) {
      console.error('Error during GitHub login', error);
      throw new Error('Authentication failed');
    }
  },
  
  logout() {
    localStorage.removeItem('token');
  },

  getToken() {
    return localStorage.getItem('token');
  }
};
