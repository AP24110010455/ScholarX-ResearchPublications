const axios = require('axios');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api';

async function testReviewSecurity() {
  try {
    console.log("1. Logging in as Researcher (Author)...");
    const authAuthor = await axios.post(`${API_URL}/auth/login`, { email: 'researcher@researchhub.com', password: 'password123' });
    const authorCookie = authAuthor.headers['set-cookie'].find(c => c.startsWith('jwt='));

    console.log("2. Author submitting a paper...");
    // Mock multipart form data (simplified for this test if endpoint allowed JSON, but it doesn't. 
    // We already know upload works from testFlow.js. Let's assume we have a paper ID.)
    // Let's fetch papers to find one.
    const papersRes = await axios.get(`${API_URL}/papers`, { headers: { Cookie: authorCookie } });
    const paperId = papersRes.data[0]._id;
    console.log(`Targeting Paper ID: ${paperId}`);

    console.log("3. Logging in as another Researcher (Non-Reviewer)...");
    const authOther = await axios.post(`${API_URL}/auth/login`, { email: 'researcher_other@researchhub.com', password: 'password123' }).catch(async () => {
        // Register if not exists
        await axios.post(`${API_URL}/auth/register`, { name: 'Other User', email: 'researcher_other@researchhub.com', password: 'password123' });
        return axios.post(`${API_URL}/auth/login`, { email: 'researcher_other@researchhub.com', password: 'password123' });
    });
    const otherCookie = authOther.headers['set-cookie'].find(c => c.startsWith('jwt='));

    console.log("4. Attempting to submit a review from unauthorized user (should FAIL)...");
    try {
        await axios.post(`${API_URL}/reviews`, 
            { paperId, comments: 'Hacked review', decision: 'Accept' },
            { headers: { Cookie: otherCookie } }
        );
        console.error("❌ ERROR: Security check FAILED. Unauthorized user submitted a review.");
    } catch (err) {
        if (err.response && (err.response.status === 403 || err.response.status === 401)) {
            console.log("✅ SUCCESS: Unauthorized review attempt blocked with 403/401.");
        } else {
            console.error(`❌ Unexpected error: ${err.response?.status} ${err.response?.data?.message}`);
        }
    }

  } catch (err) {
    console.error("Test execution failed:", err.message);
  }
}

testReviewSecurity();
