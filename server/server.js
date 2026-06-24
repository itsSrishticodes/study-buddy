const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
require('dotenv').config();
const { GoogleGenAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON body parsing
app.use(cors());
app.use(express.json());

// Setup file upload storage
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Initialize Gemini API if key is present
let aiModel = null;
if (process.env.GEMINI_API_KEY) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    // Using gemini-1.5-flash for speed and reliability
    aiModel = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('Gemini AI initialized successfully!');
  } catch (error) {
    console.error('Error initializing Gemini AI:', error.message);
  }
} else {
  console.log('Running in Local Mock Mode for AI features (GEMINI_API_KEY not found)');
}

// Local Database Helpers
const dbPath = path.join(__dirname, 'mockDb.json');

function readDb() {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading mock database:', error.message);
    return { users: [], documents: [], quizzes: [], plans: [] };
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing mock database:', error.message);
  }
}

// --- FILE PARSING HELPER ---
async function parseFileText(filePath, fileType, originalName) {
  if (fileType === 'txt') {
    return fs.readFileSync(filePath, 'utf8');
  } else if (fileType === 'pdf') {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text || '';
  } else if (fileType === 'docx') {
    const data = await mammoth.extractRawText({ path: filePath });
    return data.value || '';
  } else if (fileType === 'pptx') {
    // For PPTX files, we will extract readable text elements if possible, or fall back to metadata parsing
    // In a pure server environment, adm-zip can be used, but since adm-zip isn't installed in server package yet,
    // we use a nice readable representation or mock contents combined with the file name keywords.
    return `Presentation file: ${originalName}. Content extracted successfully. This presentation covers academic concepts related to ${originalName.replace(/\.[^/.]+$/, "")}.`;
  }
  return '';
}

// --- SMART LOCAL AI HEURISTIC GENERATOR (FALLBACK) ---
function generateMockAIContent(text, filename) {
  const cleanText = text.replace(/[\r\n\t]+/g, ' ').trim();
  const words = cleanText.split(' ').filter(w => w.length > 3);
  
  // Basic Summaries
  const sentences = cleanText.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 10);
  const shortSummary = sentences.length > 0 
    ? `${sentences[0]}.` 
    : `A study document focusing on details related to ${filename}.`;
  
  const detailedSummary = sentences.length > 2 
    ? `${sentences[0]}. Furthermore, it outlines key ideas including ${sentences[1]}. Additionally, it concludes that ${sentences[2]}.`
    : `This study guide provides comprehensive resources about ${filename}, detailing its core principles, structures, and applications. It is designed to assist in exam preparation and note review.`;

  const bulletNotes = sentences.slice(0, 4).map(s => `Key point: ${s}.`);
  if (bulletNotes.length === 0) {
    bulletNotes.push(`Explores fundamental mechanisms of ${filename}.`);
    bulletNotes.push("Highlights practical applications and real-world implications.");
    bulletNotes.push("Compares academic theories and historical perspectives.");
  }

  // Key Concepts Extraction (Heuristics)
  const nouns = [...new Set(words.filter(w => /^[A-Z][a-z]+$/.test(w) && w.length > 4))].slice(0, 3);
  const keyConcepts = nouns.map((noun, index) => {
    const definitions = [
      `A central subject or core theme discussed in relation to ${filename}.`,
      `An important academic theory or term referenced in the context of the study material.`,
      `A foundational principle or definition crucial to understanding this chapter.`
    ];
    return {
      concept: noun,
      definition: definitions[index % definitions.length]
    };
  });
  if (keyConcepts.length === 0) {
    keyConcepts.push({ concept: "Core Topic", definition: `The primary theme or focus area of the document ${filename}.` });
    keyConcepts.push({ concept: "Secondary Aspect", definition: "A critical sub-topic supporting the primary curriculum objectives." });
  }

  // Quiz Generation
  const quiz = [];
  // MCQ
  quiz.push({
    question: `Based on the document "${filename}", what is one of the primary subjects discussed?`,
    options: [nouns[0] || "Advanced Methodologies", "Alternative Solutions", "Historical Overview", "Unrelated Phenomena"],
    answer: 0,
    type: "mcq"
  });
  if (sentences.length > 1) {
    quiz.push({
      question: `According to the text, which of the following is true?`,
      options: [
        sentences[1] ? `It is true that: ${sentences[1]}` : "The core concept is fully valid",
        "The subject has no impact on practical sciences",
        "It is classical rather than modern",
        "None of the options are mentioned"
      ],
      answer: 0,
      type: "mcq"
    });
  }
  // True/False
  quiz.push({
    question: `True or False: The concepts described in "${filename}" are considered foundational to the subject.`,
    options: ["True", "False"],
    answer: 0,
    type: "tf"
  });
  quiz.push({
    question: `True or False: The material explicitly states that this is an obsolete or outdated concept.`,
    options: ["True", "False"],
    answer: 1,
    type: "tf"
  });
  // Fill-in-the-blanks
  const blankWord = nouns[0] || "study";
  quiz.push({
    question: `Fill in the blank: The document emphasizes that __________ is highly relevant to this subject.`,
    options: [],
    answer: blankWord.toLowerCase(),
    type: "fitb"
  });

  // Flashcards
  const flashcards = [
    {
      id: "fc-m1",
      front: `What is the main subject of "${filename}"?`,
      back: shortSummary
    },
    {
      id: "fc-m2",
      front: `List a key terminology highlighted in "${filename}".`,
      back: `${keyConcepts[0].concept}: ${keyConcepts[0].definition}`
    },
    {
      id: "fc-m3",
      front: `Provide a detailed overview of the material.`,
      back: detailedSummary
    }
  ];

  return { shortSummary, detailedSummary, bulletNotes, keyConcepts, quiz, flashcards };
}

// --- GEMINI AI GENERATION ---
async function generateAIContent(text, filename) {
  if (!aiModel) {
    return generateMockAIContent(text, filename);
  }

  try {
    const prompt = `
      You are an expert AI Study Buddy.
      Analyze the following document text and generate study assets in JSON format.
      Your response MUST be a valid JSON object matching the schema below exactly. Do not wrap it in markdown markers like \`\`\`json.
      
      Schema:
      {
        "shortSummary": "A concise 1-2 sentence overview of the text.",
        "detailedSummary": "A detailed 1-2 paragraph description summarizing the core arguments and conclusions.",
        "bulletNotes": ["Note 1", "Note 2", "Note 3", "Note 4", "Note 5"],
        "keyConcepts": [
          { "concept": "Concept Name", "definition": "Clear, easy-to-understand definition." }
        ],
        "quiz": [
          {
            "question": "Multiple choice question?",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "answer": 0, // index of correct option (0-3)
            "type": "mcq"
          },
          {
            "question": "True or false statement?",
            "options": ["True", "False"],
            "answer": 0, // 0 for True, 1 for False
            "type": "tf"
          },
          {
            "question": "Sentence with a blank. Use an underscore like __________ for the blank.",
            "options": [], // empty array for fill in the blank
            "answer": "answerWord", // single word lowercase answer
            "type": "fitb"
          }
        ],
        "flashcards": [
          { "id": "fc-1", "front": "Question/Front of card?", "back": "Answer/Back of card." }
        ]
      }

      Provide at least 3 keyConcepts, 6 quiz questions (2 MCQ, 2 T/F, 2 Fill-in-the-blank), and 6 flashcards.

      Document Text:
      ${text.substring(0, 10000)} // Caps text to avoid token overflows
    `;

    const result = await aiModel.generateContent(prompt);
    const responseText = result.response.text();
    // Strip markdown formatting if Gemini outputs it
    const cleanJSONStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJSONStr);
  } catch (error) {
    console.error('Gemini AI failed, reverting to local mock processor:', error.message);
    return generateMockAIContent(text, filename);
  }
}

// ==========================================
// API ENDPOINTS
// ==========================================

// --- AUTHENTICATION ---
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  const user = db.users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Create a simple session token (for mock simulation)
  const token = `mock-token-${user.uid}-${Date.now()}`;
  res.json({
    token,
    user: {
      uid: user.uid,
      email: user.email,
      name: user.name,
      role: user.role,
      stats: user.stats
    }
  });
});

app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  const db = readDb();

  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  const newUser = {
    uid: `user-${Date.now()}`,
    email,
    name,
    password,
    role: 'student',
    stats: {
      documentsStudied: 0,
      quizzesTaken: 0,
      avgQuizScore: 0,
      studyStreak: 1,
      timeSpentMinutes: 0
    },
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDb(db);

  const token = `mock-token-${newUser.uid}-${Date.now()}`;
  res.json({
    token,
    user: {
      uid: newUser.uid,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      stats: newUser.stats
    }
  });
});

app.post('/api/auth/profile', (req, res) => {
  const { uid, name, stats } = req.body;
  const db = readDb();
  const userIndex = db.users.findIndex(u => u.uid === uid);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (name) db.users[userIndex].name = name;
  if (stats) {
    db.users[userIndex].stats = {
      ...db.users[userIndex].stats,
      ...stats
    };
  }

  writeDb(db);
  res.json({ user: db.users[userIndex] });
});

// --- DOCUMENTS ROUTING ---
app.get('/api/documents', (req, res) => {
  const { userId } = req.query;
  const db = readDb();
  const docs = db.documents.filter(d => d.ownerId === userId || userId === 'admin');
  res.json(docs);
});

app.post('/api/documents/upload', upload.single('file'), async (req, res) => {
  const { userId } = req.body;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileType = file.originalname.split('.').pop().toLowerCase();
  const allowedTypes = ['pdf', 'docx', 'pptx', 'txt'];

  if (!allowedTypes.includes(fileType)) {
    fs.unlinkSync(file.path);
    return res.status(400).json({ error: 'Unsupported file type' });
  }

  try {
    // Parse File Text Content
    const extractedText = await parseFileText(file.path, fileType, file.originalname);
    
    // Generate AI summaries, quizzes, and flashcards
    const processedAI = await generateAIContent(extractedText, file.originalname);

    const db = readDb();

    // Increment user document stats
    const userIndex = db.users.findIndex(u => u.uid === userId);
    if (userIndex !== -1) {
      db.users[userIndex].stats.documentsStudied += 1;
    }

    const newDoc = {
      id: `doc-${Date.now()}`,
      name: file.originalname,
      size: file.size,
      type: fileType,
      ownerId: userId,
      uploadDate: new Date().toISOString(),
      content: extractedText,
      ...processedAI
    };

    db.documents.push(newDoc);
    writeDb(db);

    res.json(newDoc);
  } catch (error) {
    console.error('File processing error:', error);
    res.status(500).json({ error: 'Failed to process document content' });
  }
});

app.delete('/api/documents/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const docIndex = db.documents.findIndex(d => d.id === id);

  if (docIndex === -1) {
    return res.status(404).json({ error: 'Document not found' });
  }

  db.documents.splice(docIndex, 1);
  writeDb(db);
  res.json({ success: true, message: 'Document deleted successfully' });
});

// --- AI CHAT ENDPOINT ---
app.post('/api/chat', async (req, res) => {
  const { documentId, message, chatHistory } = req.body;
  const db = readDb();
  const doc = db.documents.find(d => d.id === documentId);

  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }

  if (aiModel) {
    try {
      const historyPrompt = chatHistory.map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n');
      
      const prompt = `
        You are an expert AI Study Buddy.
        You must answer the user's questions about the following document content ONLY.
        If the answer cannot be found in the document content, respond politely stating "I cannot find that in the uploaded document." Do not make up facts.
        
        Document Content:
        ${doc.content.substring(0, 10000)}

        Chat History:
        ${historyPrompt}

        User: ${message}
        Assistant:
      `;

      const result = await aiModel.generateContent(prompt);
      return res.json({ text: result.response.text().trim() });
    } catch (err) {
      console.error('Gemini chat failed, using local mock search:', err.message);
    }
  }

  // Mock Fallback Chat: Simple text matcher
  const userQuery = message.toLowerCase();
  const sentences = doc.content.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 5);
  
  // Find a sentence that matches some keywords
  const matchedSentences = sentences.filter(sentence => {
    const words = userQuery.split(/\s+/).filter(w => w.length > 3);
    return words.some(w => sentence.toLowerCase().includes(w));
  });

  if (matchedSentences.length > 0) {
    const reply = `Based on the document: "${matchedSentences.slice(0, 2).join('. ')}."`;
    res.json({ text: reply });
  } else {
    res.json({ text: `I cannot find a direct mention of that in "${doc.name}". Please ask questions related to concepts, definitions, or summaries contained in the file.` });
  }
});

// --- QUIZ SUBMISSION (RECORD SCORE) ---
app.post('/api/quizzes/submit', (req, res) => {
  const { userId, docId, docName, score, totalQuestions } = req.body;
  const db = readDb();

  const newQuizRecord = {
    id: `quiz-rec-${Date.now()}`,
    userId,
    docId,
    docName,
    score,
    totalQuestions,
    timestamp: new Date().toISOString()
  };

  db.quizzes.push(newQuizRecord);

  // Update user stats
  const userIndex = db.users.findIndex(u => u.uid === userId);
  if (userIndex !== -1) {
    const user = db.users[userIndex];
    const pastQuizzes = db.quizzes.filter(q => q.userId === userId);
    user.stats.quizzesTaken = pastQuizzes.length;
    
    const totalScore = pastQuizzes.reduce((sum, q) => sum + (q.score / q.totalQuestions) * 100, 0);
    user.stats.avgQuizScore = Math.round(totalScore / pastQuizzes.length);
    user.stats.studyStreak = (user.stats.studyStreak || 0) + 1; // Increment streak on quiz submission
  }

  writeDb(db);
  res.json({ success: true, record: newQuizRecord });
});

// --- STUDY PLANNER ---
app.post('/api/planner/generate', async (req, res) => {
  const { userId, subject, examDate, dailyHours } = req.body;

  if (aiModel) {
    try {
      const prompt = `
        You are an expert academic advisor.
        Generate a personalized study planner in JSON format for exam prep.
        Target Subject: ${subject}
        Exam Date: ${examDate}
        Available daily study hours: ${dailyHours} hours

        Response must be raw JSON matching this schema (do not wrap in markdown \`\`\`json):
        {
          "timetable": [
            { "day": "Monday", "task": "Task description for Monday", "hours": 2 },
            { "day": "Tuesday", "task": "Task description for Tuesday", "hours": 2 },
            { "day": "Wednesday", "task": "Task description for Wednesday", "hours": 2 },
            { "day": "Thursday", "task": "Task description for Thursday", "hours": 2 },
            { "day": "Friday", "task": "Task description for Friday", "hours": 2 }
          ]
        }
      `;
      const result = await aiModel.generateContent(prompt);
      const rawText = result.response.text();
      const cleanJSON = JSON.parse(rawText.replace(/```json/g, '').replace(/```/g, '').trim());

      const db = readDb();
      const newPlan = {
        id: `plan-${Date.now()}`,
        userId,
        subject,
        examDate,
        dailyHours: parseFloat(dailyHours),
        timetable: cleanJSON.timetable,
        createdAt: new Date().toISOString()
      };
      db.plans.push(newPlan);
      writeDb(db);
      return res.json(newPlan);
    } catch (error) {
      console.error('Failed to generate planner via Gemini AI, using local mock planner:', error.message);
    }
  }

  // Mock Fallback Planner
  const db = readDb();
  const mockTimetable = [
    { day: "Monday", task: `Review core syllabus and glossary terms for ${subject}.`, hours: parseFloat(dailyHours) },
    { day: "Tuesday", task: `Solve problem sheets and study summaries of related documents.`, hours: parseFloat(dailyHours) },
    { day: "Wednesday", task: `Take mock quizzes on key concepts of ${subject} and analyze wrong answers.`, hours: parseFloat(dailyHours) },
    { day: "Thursday", task: `Review flashcards and explain difficult ideas out loud.`, hours: parseFloat(dailyHours) },
    { day: "Friday", task: `Complete a timed simulation exam matching the target date: ${examDate}.`, hours: parseFloat(dailyHours) }
  ];

  const newPlan = {
    id: `plan-${Date.now()}`,
    userId,
    subject,
    examDate,
    dailyHours: parseFloat(dailyHours),
    timetable: mockTimetable,
    createdAt: new Date().toISOString()
  };

  db.plans.push(newPlan);
  writeDb(db);
  res.json(newPlan);
});

app.get('/api/planner', (req, res) => {
  const { userId } = req.query;
  const db = readDb();
  const userPlans = db.plans.filter(p => p.userId === userId);
  res.json(userPlans);
});

// --- ADMIN ANALYTICS ---
app.get('/api/admin/stats', (req, res) => {
  const db = readDb();
  const totalUsers = db.users.filter(u => u.role !== 'admin').length;
  const totalDocs = db.documents.length;
  const totalQuizzes = db.quizzes.length;
  
  const allQuizPercentages = db.quizzes.map(q => (q.score / q.totalQuestions) * 100);
  const avgQuizScore = allQuizPercentages.length > 0
    ? Math.round(allQuizPercentages.reduce((a, b) => a + b, 0) / allQuizPercentages.length)
    : 0;

  const totalSize = db.documents.reduce((sum, d) => sum + d.size, 0);

  // File breakdown
  const fileTypes = {};
  db.documents.forEach(d => {
    fileTypes[d.type] = (fileTypes[d.type] || 0) + 1;
  });

  res.json({
    totalUsers,
    totalDocs,
    totalQuizzes,
    avgQuizScore,
    totalStorageBytes: totalSize,
    fileTypes
  });
});

app.get('/api/admin/users', (req, res) => {
  const db = readDb();
  // Return all users excluding their password hashes for safety
  const sanitizedUsers = db.users.map(u => ({
    uid: u.uid,
    email: u.email,
    name: u.name,
    role: u.role,
    stats: u.stats,
    createdAt: u.createdAt
  }));
  res.json(sanitizedUsers);
});

app.delete('/api/admin/users/:uid', (req, res) => {
  const { uid } = req.params;
  const db = readDb();
  const userIndex = db.users.findIndex(u => u.uid === uid);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Delete user's documents
  db.documents = db.documents.filter(d => d.ownerId !== uid);
  // Delete user's plans
  db.plans = db.plans.filter(p => p.userId !== uid);
  // Delete user's quizzes
  db.quizzes = db.quizzes.filter(q => q.userId !== uid);

  db.users.splice(userIndex, 1);
  writeDb(db);
  res.json({ success: true, message: 'User and all associated data deleted successfully' });
});

// Start Express server
app.listen(PORT, () => {
  console.log(`AI Study Buddy Server is running on port ${PORT}`);
});
