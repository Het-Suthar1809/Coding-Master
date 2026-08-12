const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const { QuizAttempt } = require('../models/Quiz');
const User = require('../models/User');
const { isAuthenticated, isTeacher } = require('../middleware/auth');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

// Directory where certificate PDFs are stored
const certificatesDir = path.join(__dirname, '..', 'certificates');

// Ensure certificates directory exists
if (!fs.existsSync(certificatesDir)) {
  fs.mkdirSync(certificatesDir, { recursive: true });
}

// Function to generate certificate number
const generateCertificateNumber = () => {
  return 'CM-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
};

// Function to generate verification code
const generateVerificationCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

// Generate a styled PDF certificate and return its relative file path
const generateCertificatePdf = (certificate, studentName, teacherName) => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `${certificate.certificateNumber}.pdf`;
      const filePath = path.join(certificatesDir, fileName);

      const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      const pageWidth = 841.89;
      const pageHeight = 595.28;
      const blue = '#2563eb';
      const gold = '#b45309';
      const dark = '#1e293b';
      const gray = '#64748b';

      // Outer decorative border
      doc.rect(0, 0, pageWidth, pageHeight).fill('#f8fafc');
      doc.rect(24, 24, pageWidth - 48, pageHeight - 48).lineWidth(3).stroke(blue);
      doc.rect(32, 32, pageWidth - 64, pageHeight - 64).lineWidth(1).stroke(gold);

      // Header
      doc.font('Helvetica-Bold').fontSize(42).fillColor(blue).text('Certificate of Achievement', 0, 88, { align: 'center', width: pageWidth });
      doc.moveDown(0.2);
      doc.font('Helvetica').fontSize(14).fillColor(gray).text('This is to proudly certify that', { align: 'center', width: pageWidth });

      // Student name
      doc.moveDown(1.2);
      doc.font('Helvetica-Bold').fontSize(34).fillColor(dark).text(studentName, { align: 'center', width: pageWidth });

      // Course details
      doc.moveDown(1);
      doc.font('Helvetica').fontSize(15).fillColor(gray).text('has successfully completed the course', { align: 'center', width: pageWidth });
      doc.moveDown(0.6);
      doc.font('Helvetica-Bold').fontSize(22).fillColor(blue).text(certificate.course, { align: 'center', width: pageWidth });

      if (certificate.score != null) {
        doc.moveDown(0.8);
        doc.font('Helvetica').fontSize(14).fillColor(gray).text(`with a score of ${Number(certificate.score).toFixed(2)}%`, { align: 'center', width: pageWidth });
      }

      // Issue details
      const issueDate = new Date(certificate.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      const expiryDate = new Date(certificate.expiryDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

      doc.moveDown(1.4);
      doc.font('Helvetica').fontSize(11).fillColor(gray).text(`Issued on ${issueDate}  •  Valid until ${expiryDate}`, { align: 'center', width: pageWidth });
      doc.moveDown(0.4);
      doc.font('Helvetica').fontSize(10).fillColor(gray).text(`Certificate No: ${certificate.certificateNumber}  •  Verification Code: ${certificate.verificationCode}`, { align: 'center', width: pageWidth });

      // Signature
      doc.moveDown(1.6);
      doc.font('Helvetica-Bold').fontSize(13).fillColor(dark).text(teacherName, 100, 505, { width: 250, align: 'center' });
      doc.moveDown(0.4);
      doc.font('Helvetica').fontSize(10).fillColor(gray).text('Issued By', 100, 528, { width: 250, align: 'center' });
      doc.moveTo(110, 500).lineTo(340, 500).lineWidth(1).stroke(dark);

      // Footer branding
      doc.font('Helvetica-Bold').fontSize(12).fillColor(blue).text('Coding Master', 0, 545, { align: 'center', width: pageWidth });

      doc.end();
      stream.on('finish', () => resolve(`certificates/${fileName}`));
      stream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
};

// GET ALL CERTIFICATES (for a student or all if teacher)
router.get('/', isAuthenticated, async (req, res) => {
  try {
    let filter = {};

    if (req.session.user.role === 'student') {
      filter.student = req.session.user.id;
    }

    const certificates = await Certificate.find(filter)
      .populate('student', 'fullName email')
      .populate('issuedBy', 'fullName email')
      .sort({ issueDate: -1 });

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
});

// GET ALL STUDENTS (TEACHER ONLY - for issuing certificates)
router.get('/students', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }, 'fullName email');
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// ISSUE CERTIFICATE MANUALLY (TEACHER ONLY)
router.post('/', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const { studentId, course, score, expiryDays } = req.body;

    if (!studentId || !course || score === undefined || score === '') {
      return res.status(400).json({ error: 'Student, course and score are required' });
    }

    const parsedScore = Number(score);
    if (isNaN(parsedScore) || parsedScore < 0 || parsedScore > 100) {
      return res.status(400).json({ error: 'Score must be a number between 0 and 100' });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ error: 'Student not found' });
    }

    const days = Number(expiryDays) > 0 ? Number(expiryDays) : 365;

    const certificate = new Certificate({
      certificateNumber: generateCertificateNumber(),
      student: studentId,
      course,
      score: parsedScore,
      issueDate: Date.now(),
      expiryDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
      issuedBy: req.session.user.id,
      verificationCode: generateVerificationCode(),
      isValid: true
    });

    await certificate.save();

    // Generate the PDF file (best effort - certificate is still issued if this fails)
    try {
      certificate.certificateFile = await generateCertificatePdf(certificate, student.fullName, req.session.user.fullName);
      await certificate.save();
    } catch (pdfError) {
      console.error('Certificate PDF generation error:', pdfError);
    }

    res.status(201).json({
      message: 'Certificate issued successfully',
      certificate
    });

  } catch (error) {
    console.error('Issue certificate error:', error);
    res.status(500).json({ error: 'Failed to issue certificate' });
  }
});

// GET SINGLE CERTIFICATE
router.get('/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('student', 'fullName email')
      .populate('issuedBy', 'fullName email')
      .populate('quizAttempt');

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json(certificate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch certificate' });
  }
});

// DOWNLOAD CERTIFICATE PDF
router.get('/:id/download', isAuthenticated, async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Students can only download their own certificates
    if (req.session.user.role === 'student' && String(certificate.student) !== String(req.session.user.id)) {
      return res.status(403).json({ error: 'You can only download your own certificates' });
    }

    if (!certificate.certificateFile) {
      return res.status(404).json({ error: 'Certificate PDF has not been generated' });
    }

    const filePath = path.join(__dirname, '..', certificate.certificateFile);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Certificate PDF file not found' });
    }

    res.download(filePath, `${certificate.certificateNumber}.pdf`);
  } catch (error) {
    console.error('Download certificate error:', error);
    res.status(500).json({ error: 'Failed to download certificate' });
  }
});

// GENERATE CERTIFICATE (TEACHER ONLY - after student passes quiz)
router.post('/generate/:attemptId', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.attemptId)
      .populate('quiz')
      .populate('student');

    if (!attempt) {
      return res.status(404).json({ error: 'Quiz attempt not found' });
    }

    if (!attempt.isPassed) {
      return res.status(400).json({ error: 'Student must pass the quiz to receive a certificate' });
    }

    // Check if certificate already exists
    const existingCert = await Certificate.findOne({ quizAttempt: req.params.attemptId });
    if (existingCert) {
      return res.status(400).json({ error: 'Certificate already generated for this attempt' });
    }

    const certificate = new Certificate({
      certificateNumber: generateCertificateNumber(),
      student: attempt.student._id,
      course: attempt.quiz.title,
      quizAttempt: req.params.attemptId,
      score: attempt.percentage,
      issueDate: Date.now(),
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year validity
      issuedBy: req.session.user.id,
      verificationCode: generateVerificationCode(),
      isValid: true
    });

    await certificate.save();

    // Generate the PDF file (best effort - certificate is still issued if this fails)
    try {
      certificate.certificateFile = await generateCertificatePdf(certificate, attempt.student.fullName, req.session.user.fullName);
      await certificate.save();
    } catch (pdfError) {
      console.error('Certificate PDF generation error:', pdfError);
    }

    // Update quiz attempt
    attempt.certificateGenerated = true;
    await attempt.save();

    res.status(201).json({
      message: 'Certificate generated successfully',
      certificate
    });

  } catch (error) {
    console.error('Generate certificate error:', error);
    res.status(500).json({ error: 'Failed to generate certificate' });
  }
});

// VERIFY CERTIFICATE (PUBLIC)
router.post('/verify', async (req, res) => {
  try {
    const { certificateNumber, verificationCode } = req.body;

    if (!certificateNumber || !verificationCode) {
      return res.status(400).json({ error: 'Certificate number and verification code required' });
    }

    const certificate = await Certificate.findOne({
      certificateNumber,
      verificationCode
    }).populate('student', 'fullName email')
      .populate('issuedBy', 'fullName email');

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found or invalid' });
    }

    // Check if certificate is still valid
    if (certificate.expiryDate < Date.now()) {
      return res.status(400).json({ error: 'Certificate has expired' });
    }

    if (!certificate.isValid) {
      return res.status(400).json({ error: 'Certificate is no longer valid' });
    }

    res.json({
      message: 'Certificate verified successfully',
      certificate: {
        certificateNumber: certificate.certificateNumber,
        studentName: certificate.student.fullName,
        course: certificate.course,
        score: certificate.score,
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        isValid: certificate.isValid,
        issuedBy: certificate.issuedBy.fullName
      }
    });

  } catch (error) {
    res.status(500).json({ error: 'Certificate verification failed' });
  }
});

// REVOKE CERTIFICATE (TEACHER ONLY)
router.put('/:id/revoke', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    certificate.isValid = false;
    await certificate.save();

    res.json({
      message: 'Certificate revoked successfully',
      certificate
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to revoke certificate' });
  }
});

module.exports = router;
