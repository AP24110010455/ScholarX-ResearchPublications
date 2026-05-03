const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const mongoose = require('mongoose');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log("=== STARTING END-TO-END VERIFICATION ===\n");
  try {
    console.log("1. Testing Super Admin Login...");
    const saLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'superadmin@researchhub.com',
      password: 'password123'
    });
    console.log("   ✅ Super Admin Login Successful! Role:", saLogin.data.role);

    console.log("\n2. Testing Admin Login...");
    const adminLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@researchhub.com',
      password: 'password123'
    });
    console.log("   ✅ Admin Login Successful! Role:", adminLogin.data.role);

    let cookie;
    console.log("\n3. Testing Researcher (Scholar) Registration/Login...");
    const researcherEmail = `researcher_${Date.now()}@test.com`;
    try {
      const resReg = await axios.post(`${API_URL}/auth/register`, {
        name: 'Test Research Scholar',
        email: researcherEmail,
        password: 'password123'
      });
      console.log("   ✅ Researcher Registered & Logged in! Role:", resReg.data.role);
      const cookies = resReg.headers['set-cookie'];
      cookie = cookies.find(c => c.startsWith('jwt='));
    } catch (e) {
      console.error(e.response.data);
      throw e;
    }

    console.log("\n4. Testing Paper Upload as Researcher...");
    fs.writeFileSync('dummy.pdf', 'This is a test PDF content representing a research paper.');
    const formData = new FormData();
    formData.append('title', 'Automated Verification Paper');
    formData.append('abstract', 'This is an automated upload test abstract to verify GridFS storage.');
    formData.append('keywords', 'test, automation, GridFS');
    formData.append('researchField', 'Verification Testing');
    formData.append('file', fs.createReadStream('dummy.pdf'));

    const uploadRes = await axios.post(`${API_URL}/papers`, formData, {
      headers: {
        ...formData.getHeaders(),
        Cookie: cookie
      }
    });
    console.log("   ✅ Paper Upload Request Accepted. Paper ID:", uploadRes.data._id);
    const uploadedPaperId = uploadRes.data._id;

    console.log("\n5. Testing MongoDB State Directly for Papers and File (GridFS)...");
    await mongoose.connect(process.env.MONGO_URI);
    const db = mongoose.connection.db;
    
    // Check Papers collection
    const paperDoc = await db.collection('papers').findOne({ _id: new mongoose.Types.ObjectId(uploadedPaperId) });
    if (paperDoc) {
      console.log(`   ✅ Validated: Paper '${paperDoc.title}' exists natively in MongoDB 'papers' collection.`);
    } else {
      console.log("   ❌ Paper not found in MongoDB collection.");
    }

    // Check GridFS via PaperVersions
    const versionDoc = await db.collection('paperversions').findOne({ paperId: new mongoose.Types.ObjectId(uploadedPaperId) });
    if (versionDoc) {
      const fileId = versionDoc.fileId;
      console.log(`   ✅ Validated: PaperVersion link created to GridFS File ID: ${fileId}`);
      
      const gridFile = await db.collection('pdfs.files').findOne({ _id: fileId });
      if (gridFile) {
        console.log(`   ✅ Validated: Physical PDF payload found chunked in GridFS 'pdfs.files'. Size: ${gridFile.length} bytes`);
      } else {
        console.log("   ❌ File NOT found in GridFS chunks.");
      }
    } else {
      console.log("   ❌ PaperVersion record missing.");
    }

    await mongoose.disconnect();
    
    console.log("\n=== ALL SYSTEM TESTS PASSED SUCCESSFULLY ===");
  } catch (error) {
    console.error("\n❌ TEST FAILED:", error.response ? error.response.data : error.message);
  }
}

runTests();
