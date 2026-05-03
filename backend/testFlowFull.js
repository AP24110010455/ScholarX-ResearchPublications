const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const mongoose = require('mongoose');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api';

async function runFullTest() {
  console.log("=== STARTING FULL END-TO-END VERIFICATION FLOW ===\n");
  try {
    const getCookie = (res) => {
      const cookies = res.headers['set-cookie'];
      return cookies ? cookies.find(c => c.startsWith('jwt=')) : null;
    };

    console.log("1. Setting up Test Users...");
    
    const adminRes = await axios.post(`${API_URL}/auth/login`, { email: 'admin@researchhub.com', password: 'password123' });
    const adminCookie = getCookie(adminRes);
    const saRes = await axios.post(`${API_URL}/auth/login`, { email: 'superadmin@researchhub.com', password: 'password123' });
    
    const uniqueId = Date.now();
    let researcherCookie, reviewerCookie, editorCookie, researcherId, reviewerId, editorId;
    
    // Register Researcher
    const resReg = await axios.post(`${API_URL}/auth/register`, { name: 'Dr. Researcher', email: `res_${uniqueId}@test.com`, password: 'password123' });
    researcherCookie = getCookie(resReg);
    researcherId = resReg.data._id;
    
    // Register potential Reviewer & Editor
    const revReg = await axios.post(`${API_URL}/auth/register`, { name: 'Dr. Reviewer', email: `rev_${uniqueId}@test.com`, password: 'password123' });
    reviewerId = revReg.data._id;
    const edReg = await axios.post(`${API_URL}/auth/register`, { name: 'Dr. Editor', email: `ed_${uniqueId}@test.com`, password: 'password123' });
    editorId = edReg.data._id;
    
    console.log("   ✅ Users registered successfully.");

    // 2. Admin Changes Roles
    console.log("\n2. Admin changing roles (RBAC Test)...");
    await axios.put(`${API_URL}/users/role`, { userId: reviewerId, role: 'Reviewer' }, { headers: { Cookie: adminCookie } });
    await axios.put(`${API_URL}/users/role`, { userId: editorId, role: 'Editor' }, { headers: { Cookie: adminCookie } });
    console.log("   ✅ Admin successfully promoted Reviewer and Editor.");

    // Acquire Reviewer and Editor cookies
    const revLog = await axios.post(`${API_URL}/auth/login`, { email: `rev_${uniqueId}@test.com`, password: 'password123' });
    reviewerCookie = getCookie(revLog);
    const edLog = await axios.post(`${API_URL}/auth/login`, { email: `ed_${uniqueId}@test.com`, password: 'password123' });
    editorCookie = getCookie(edLog);

    // 3. Researcher Uploads Paper
    console.log("\n3. Researcher submitting a paper...");
    fs.writeFileSync('test_manuscript.pdf', 'Virtual PDF data block representing quantum mechanics research.');
    const formData = new FormData();
    formData.append('title', 'Quantum Mechanisms in AI Test Validation');
    formData.append('abstract', 'A robust study verifying the ResearchHub architecture end-to-end.');
    formData.append('keywords', 'AI, Quantum');
    formData.append('researchField', 'Computer Science');
    formData.append('file', fs.createReadStream('test_manuscript.pdf'));

    const uploadRes = await axios.post(`${API_URL}/papers`, formData, {
      headers: { ...formData.getHeaders(), Cookie: researcherCookie }
    });
    const paperId = uploadRes.data._id;
    console.log(`   ✅ Paper submitted successfully. Paper ID: ${paperId}`);

    // 4. Editor assigns Reviewer and updates status
    console.log("\n4. Editor assigning reviewer and updating status...");
    const editorPapersBefore = await axios.get(`${API_URL}/papers`, { headers: { Cookie: editorCookie } });
    if(editorPapersBefore.data.length === 0) throw new Error("Editor cannot see papers!");
    
    await axios.put(`${API_URL}/papers/${paperId}`, {
      status: 'Under Review',
      reviewers: [reviewerId]
    }, { headers: { Cookie: editorCookie } });
    console.log("   ✅ Editor successfully moved paper to 'Under Review' and assigned Reviewer.");

    // 5. Reviewer Retrieves Paper & Leave Review
    console.log("\n5. Reviewer retrieving assigned paper and submitting review...");
    const reviewerPapers = await axios.get(`${API_URL}/papers`, { headers: { Cookie: reviewerCookie } });
    const assignedPaper = reviewerPapers.data.find(p => p._id === paperId);
    if(!assignedPaper) throw new Error("Reviewer cannot see assigned paper!");

    await axios.post(`${API_URL}/reviews`, {
      paperId,
      comments: "This paper is excellent. The methodology is sound.",
      decision: "Accept"
    }, { headers: { Cookie: reviewerCookie } });
    console.log("   ✅ Reviewer successfully submitted an 'Accept' review.");

    // 6. Editor approves paper to Published
    console.log("\n6. Editor finalizing paper status to 'Published'...");
    await axios.put(`${API_URL}/papers/${paperId}`, {
      status: 'Published'
    }, { headers: { Cookie: editorCookie } });
    console.log("   ✅ Paper is now Published.");

    // 7. Public Library Integration
    console.log("\n7. Simulating Public user requesting library papers...");
    const publicPapers = await axios.get(`${API_URL}/papers/public`);
    const isPublished = publicPapers.data.find(p => p._id === paperId);
    if(isPublished) {
      console.log(`   ✅ Paper '${isPublished.title}' found visibly in the public API endpoint!`);
    } else {
      throw new Error("Published paper not found in public library!");
    }

    // 8. API Verification on Paper Details
    console.log("\n8. GridFS & Review Output Verification...");
    const paperDetailsFetch = await axios.get(`${API_URL}/papers/${paperId}`, { headers: { Cookie: researcherCookie } });
    const versionRecord = paperDetailsFetch.data.versions[0];
    if(versionRecord && versionRecord.fileId) {
      console.log(`   ✅ GridFS Mapping verified on Fetch. Attached MongoDB Buffer ID: ${versionRecord.fileId}`);
    } else {
      throw new Error("GridFS PDF File ID mapping failed on fetch!");
    }
    
    const fetchedReviews = await axios.get(`${API_URL}/reviews/${paperId}`, { headers: { Cookie: editorCookie } });
    if (fetchedReviews.data.length > 0 && fetchedReviews.data[0].decision === "Accept") {
       console.log("   ✅ Verified that review data ('Accept') accurately attached to the Paper Details.");
    } else {
      throw new Error("Review attachment failed!");
    }

    console.log("\n================================================");
    console.log("🎉 ALL ROLE ABILITIES AND END-TO-END FLOWS VERIFIED 🎉");
    console.log("================================================\n");

  } catch (error) {
    if (error.response) {
      console.error("\n❌ FULL TEST FAILED (HTTP):", error.response.status, error.response.data);
    } else {
      console.error("\n❌ FULL TEST FAILED (SYSTEM):", error.message);
    }
  }
}

runFullTest();
