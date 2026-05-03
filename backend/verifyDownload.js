const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api';

async function verify() {
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;

  console.log("🔍 STEP 1: Querying MongoDB Natively...");
  // Find the latest paper version uploaded
  const versionDoc = await db.collection('paperversions').findOne({}, { sort: { _id: -1 } });
  
  if (!versionDoc) {
     console.log("❌ No papers found in DB!");
     return mongoose.disconnect();
  }

  const fileId = versionDoc.fileId;
  console.log(`✅ Found MongoDB PaperVersion associating with GridFS ID: ${fileId}`);
  
  const gridFile = await db.collection('pdfs.files').findOne({ _id: fileId });
  if (gridFile) {
      console.log(`✅ CONFIRMED: MongoDB physical PDF payload natively exists in 'pdfs.files'. Size: ${gridFile.length} bytes.`);
      // Show chunks presence
      const chunksCount = await db.collection('pdfs.chunks').countDocuments({ files_id: fileId });
      console.log(`✅ CONFIRMED: Document is safely fragmented into ${chunksCount} GridFS byte chunks securely in the database.\n`);
  } else {
      console.log("❌ MongoDB physical record NOT found in 'pdfs.files'!\n");
  }

  console.log("🚀 STEP 2: Attacking the Backend Download Pipeline...");
  console.log(`⏳ Downloading from API Endpoint: /api/papers/download/${fileId}`);
  try {
     const response = await axios({
        method: 'get',
        url: `${API_URL}/papers/download/${fileId}`,
        responseType: 'arraybuffer'
     });
     
     const downloadedBuffer = Buffer.from(response.data);
     console.log(`✅ SUCCESS: File retrieved! Transmitted Size: ${downloadedBuffer.length} bytes.`);
     
     console.log(`\n📄 Raw Content Extracted directly from Database download:`);
     console.log(`   "${downloadedBuffer.toString('utf-8')}"\n`);
     
  } catch (err) {
     console.log("❌ Failed to download via API:", err.message);
  }

  await mongoose.disconnect();
}

verify();
