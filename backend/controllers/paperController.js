const Paper = require('../models/Paper');
const PaperVersion = require('../models/PaperVersion');
const sendEmail = require('../utils/sendEmail');
const mongoose = require('mongoose');

const submitPaper = async (req, res) => {
  try {
    const { title, abstract, keywords, researchField, coAuthors, content } = req.body;
    
    if (!req.file && !content) {
      return res.status(400).json({ message: 'Please provide either a PDF file or manuscript content.' });
    }

    const paper = await Paper.create({
      title,
      abstract,
      keywords: keywords ? keywords.split(',').map(k => k.trim()) : [],
      researchField,
      authorId: req.user._id,
      content: content || null,
      coAuthors: (() => {
        try {
          return coAuthors ? (typeof coAuthors === 'string' ? JSON.parse(coAuthors) : coAuthors) : [];
        } catch {
          return [];
        }
      })()
    });

    if (req.file) {
      const conn = mongoose.connection;
      const bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: 'pdfs' });
      
      const uploadStream = bucket.openUploadStream(req.file.originalname, {
          contentType: req.file.mimetype
      });
      
      uploadStream.end(req.file.buffer);

      await new Promise((resolve, reject) => {
        uploadStream.on('finish', resolve);
        uploadStream.on('error', reject);
      });

      await PaperVersion.create({
        paperId: paper._id,
        fileId: uploadStream.id,
        versionNumber: 1,
        content: content || null
      });
    } else {
      await PaperVersion.create({
        paperId: paper._id,
        fileId: null,
        versionNumber: 1,
        content: content || null
      });
    }

    // Non-blocking email notification — silently skipped if mail credentials not configured
    sendEmail({
      email: req.user.email,
      subject: 'Paper Submitted Successfully',
      message: `Your paper "${title}" has been submitted successfully.`
    }).catch(() => {}); // Intentionally silent — email is optional

    res.status(201).json(paper);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPapers = async (req, res) => {
  try {
    let papers;
    if (['Super Admin', 'Admin', 'Editor', 'Researcher'].includes(req.user.role)) {
      papers = await Paper.find().populate('authorId', 'name email');
    } else if (req.user.role === 'Reviewer') {
      papers = await Paper.find({ reviewers: req.user._id }).populate('authorId', 'name email');
    } else {
      papers = await Paper.find({ authorId: req.user._id }).populate('authorId', 'name email');
    }
    res.json(papers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPaperById = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id)
      .populate('authorId', 'name email')
      .populate('reviewers', 'name email');
    
    if (!paper) return res.status(404).json({ message: 'Paper not found' });
    
    const versions = await PaperVersion.find({ paperId: paper._id });
    
    res.json({ paper, versions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePaperStatus = async (req, res) => {
  try {
    const { status, reviewers } = req.body;
    const paper = await Paper.findById(req.params.id);

    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    if (status) paper.status = status;
    if (reviewers) paper.reviewers = reviewers;

    await paper.save();
    res.json(paper);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const downloadPaper = async (req, res) => {
  try {
    const conn = mongoose.connection;
    const bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: 'pdfs' });
    
    const fileId = new mongoose.Types.ObjectId(req.params.fileId);
    
    // Check if file exists first to avoid setting headers on error
    const files = await bucket.find({ _id: fileId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ message: 'File not found' });
    }

    const file = files[0];
    res.set('Content-Type', 'application/pdf');
    res.set('Content-Disposition', `inline; filename="${file.filename}"`);

    const downloadStream = bucket.openDownloadStream(fileId);
    
    downloadStream.on('error', (error) => {
      if (!res.headersSent) {
        res.status(404).json({ message: 'Error streaming file' });
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPublishedPapers = async (req, res) => {
  try {
    const papers = await Paper.find({ status: 'Published' }).populate('authorId', 'name');
    res.json(papers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const uploadRevision = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    if (paper.authorId.toString() !== req.user._id.toString() && !['Admin', 'Super Admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { content } = req.body;

    if (!req.file && !content) {
      return res.status(400).json({ message: 'Please upload a file or provide content' });
    }

    const lastVersion = await PaperVersion.findOne({ paperId: paper._id }).sort({ versionNumber: -1 });
    const newVersionNumber = lastVersion ? lastVersion.versionNumber + 1 : 1;

    const newVersion = await PaperVersion.create({
      paperId: paper._id,
      fileId: req.file ? req.file.id : null,
      content,
      versionNumber: newVersionNumber
    });

    paper.status = 'Submitted';
    if (content) paper.content = content;
    await paper.save();

    res.status(201).json({ message: 'Revision uploaded successfully', version: newVersion });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addCoAuthor = async (req, res) => {
  try {
    const { email, name } = req.body;
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    if (paper.authorId.toString() !== req.user._id.toString() && !['Admin', 'Super Admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    paper.coAuthors.push({ name, email });
    await paper.save();

    res.status(200).json({ message: 'Co-author added successfully', coAuthors: paper.coAuthors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  submitPaper,
  getPapers,
  getPublishedPapers,
  getPaperById,
  updatePaperStatus,
  downloadPaper,
  uploadRevision,
  addCoAuthor
};
