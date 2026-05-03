const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function setup() {
  try {
    const getCookie = (res) => {
      const cookies = res.headers['set-cookie'];
      return cookies ? cookies.find(c => c.startsWith('jwt=')) : null;
    };

    console.log("Registering Users...");
    
    // Register Editor
    const edReg = await axios.post(`${API_URL}/auth/register`, { name: 'Editor User', email: 'editor@researchhub.com', password: 'password123' }).catch(e => {
        if(e.response && e.response.status === 400) return { data: { _id: null }, error: 'already exists' };
        throw e;
    });
    
    // Register Reviewer
    const revReg = await axios.post(`${API_URL}/auth/register`, { name: 'Reviewer User', email: 'reviewer@researchhub.com', password: 'password123' }).catch(e => {
        if(e.response && e.response.status === 400) return { data: { _id: null }, error: 'already exists' };
        throw e;
    });

    // Register Researcher
    const resReg = await axios.post(`${API_URL}/auth/register`, { name: 'Researcher User', email: 'researcher@researchhub.com', password: 'password123' }).catch(e => {
        if(e.response && e.response.status === 400) return { data: { _id: null }, error: 'already exists' };
        throw e;
    });

    console.log("Logging in as Admin to assign roles...");
    const adminRes = await axios.post(`${API_URL}/auth/login`, { email: 'admin@researchhub.com', password: 'password123' });
    const adminCookie = getCookie(adminRes);

    console.log("Assigning Roles in Database directly as fallback, or via API...");
    const mongoose = require('mongoose');
    require('dotenv').config();
    await mongoose.connect(process.env.MONGO_URI);
    
    await mongoose.connection.db.collection('users').updateOne({ email: 'editor@researchhub.com' }, { $set: { role: 'Editor' } });
    await mongoose.connection.db.collection('users').updateOne({ email: 'reviewer@researchhub.com' }, { $set: { role: 'Reviewer' } });
    
    await mongoose.disconnect();
    console.log('Successfully configured roles!');

  } catch (err) {
    console.error("Error setting up credentials:");
    console.error(err.response ? err.response.data : err.message || err);
  }
}

setup();
