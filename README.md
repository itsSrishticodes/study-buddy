# 🎓 AI Study Buddy

[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Gemini](https://img.shields.io/badge/Gemini_1.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)

An intelligent, full-stack AI-powered study companion that transforms your textbooks, lectures, and notes into structured learning resources. Built for students who want to study smarter, not harder, this project provides automated study guides, interactive flashcards, customizable quizzes, adaptive study planners, and a document-scoped AI chatbot.

---

## 🚀 Key Features

*   📂 **Smart Document Processor**: Seamlessly upload files in `.pdf`, `.docx`, `.pptx`, and `.txt` formats.
*   🤖 **AI Study Generator**: Automatically generates concise summaries, detailed notes, list of key definitions, digital flashcards, and customized quizzes from uploaded files.
*   💬 **Context-Aware Study Chatbot**: Ask questions directly to your documents. The AI is securely scoped to answer using only the uploaded material.
*   🃏 **Interactive Flashcards**: Master terminology with animated, double-sided digital flashcards.
*   📝 **Multi-Format Gamified Quizzes**: Test yourself with Multiple Choice Questions (MCQs), True/False (T/F), and Fill-in-the-Blank (FITB) quizzes that feed directly into your study progress.
*   📅 **Personalized Study Planner**: Generate day-by-day timetables optimized for your exam date and daily study availability.
*   🔒 **Zero-Config Database**: Operates using a lightweight local JSON database (`mockDb.json`), enabling rapid deployment and immediate local execution.
*   📊 **Admin Command Center**: Visual diagnostics, database usage metrics, file distribution charts, and student user account management.

---

## 📐 System Architecture & Flow Diagrams

### 1. Document Upload & Processing Workflow
This diagram illustrates the flow when a user uploads an academic document. The system parses the file content, feeds it to the AI Engine (Gemini 1.5 Flash or Fallback Heuristic), and generates interactive study materials.

```mermaid
graph TD
    A[User Uploads File] --> B{File Type Verification}
    B -- Supported (pdf, docx, pptx, txt) --> C[Multer Saves to server/uploads/]
    B -- Unsupported --> D[Error Returned to Client]
    C --> E[Extract Raw Text]
    E --> F{GEMINI_API_KEY Configured?}
    F -- Yes --> G[Call Gemini 1.5 Flash SDK]
    F -- No --> H[Activate Smart Local Heuristics]
    G --> I[Format Structured JSON Outputs]
    H --> I
    I --> J[Save Document & Assets in mockDb.json]
    J --> K[Update Student's Study Stats]
    K --> L[Return Completed Document to Client Dashboard]
```

### 2. Interactive Study Chatbot Flow
The AI Chatbot is scoped strictly to the uploaded document to prevent hallucinations.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as Frontend (StudyHub)
    participant Server as Express Server
    participant Gemini as Gemini 1.5 Flash

    User->>Client: Types query in document chat sidebar
    Client->>Server: POST /api/chat { docId, message, chatHistory }
    Server->>Server: Read document raw text from mockDb.json
    alt GEMINI_API_KEY is available
        Server->>Gemini: Call API with Scoped Prompt (Doc Text + History + Query)
        Gemini-->>Server: JSON/Text response containing answer
    else Running in Mock Fallback Mode
        Server->>Server: Execute Keyword Matcher over doc sentences
    end
    Server-->>Client: Returns JSON response { text }
    Client->>User: Displays answer in chat bubble
```

### 3. Study Planner Generation Flow
Create custom plans matching constraints:

```mermaid
graph LR
    A[Student Inputs Subject, Exam Date, Hours] --> B[POST /api/planner/generate]
    B --> C{AI Engine Status}
    C -- Active --> D[Gemini Creates Timetable Plan]
    C -- Fallback --> E[Heuristic Engine Builds 5-Day Plan]
    D --> F[Save to plans array in mockDb.json]
    E --> F
    F --> G[Return plan to UI Calendar view]
```

---

## 📁 Repository Structure

```text
study buddy/
├── client/                     # Frontend Vite + React Project
│   ├── public/                 # Static assets (logo, favicon)
│   ├── src/
│   │   ├── assets/             # Images and styles
│   │   ├── components/         # Global layout & sidebar
│   │   │   ├── Layout.jsx      # Navigation layout frame
│   │   │   └── Sidebar.jsx     # Modern dashboard navigation
│   │   ├── context/
│   │   │   ├── AuthContext.jsx # Global User State and authentication
│   │   │   └── ThemeContext.jsx# Light / Dark mode toggle state
│   │   ├── pages/              # Screen components
│   │   │   ├── Login.jsx       # Login/Registration page
│   │   │   ├── Dashboard.jsx   # Metrics, study streaks, files
│   │   │   ├── StudyHub.jsx    # Summaries, notes, AI chat
│   │   │   ├── Quizzes.jsx     # Multiple choice/fitb quiz view
│   │   │   ├── Flashcards.jsx  # Interactive card flipping page
│   │   │   ├── Planner.jsx     # Study timetable generator
│   │   │   └── Admin.jsx       # Admin metrics & user manager
│   │   ├── App.css             # Component styling
│   │   ├── index.css           # Premium glassmorphism design system
│   │   ├── main.jsx            # React root mount
│   │   └── App.jsx             # React routing entry point
│   ├── package.json            # Client-side configuration
│   └── vite.config.js          # Vite build config
├── server/                     # Backend Node.js + Express API
│   ├── uploads/                # Directory for uploaded documents
│   │   └── .gitkeep            # Prevents Git from ignoring empty folder
│   ├── mockDb.json             # Local database JSON file
│   ├── server.js               # Main API endpoints & AI processing
│   ├── package.json            # Server-side configuration
│   └── .env.example            # Environment template configuration
├── .gitignore                  # Git untracked files definitions
├── package.json                # Project root monorepo scripts
└── README.md                   # Project documentation (this file)
```

---

## 🛠️ Detailed Installation & Setup Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v16 or higher recommended)
*   [Git](https://git-scm.com/)

### 2. Clone and Install Dependencies
Navigate to your preferred directory, clone the codebase, and install all dependencies:

```bash
# Clone the repository
git clone https://github.com/itsSrishticodes/study-buddy.git
cd study-buddy

# Install dependencies for root, client, and server simultaneously
npm run install-all
```

### 3. Environment Configurations
Configure the backend environmental variables.

Create a `.env` file inside the `server` directory:
```bash
# Navigate to the server folder
cd server
# Create the env file (or copy the template)
copy .env.example .env
```

Open the newly created `server/.env` and add your details:
```env
PORT=5000
GEMINI_API_KEY=your_actual_google_gemini_api_key_here
```

> [!TIP]
> If you don't have a Gemini API key yet, you can leave it blank or omit `GEMINI_API_KEY`. The backend will automatically boot in **Local Mock Fallback Mode** utilizing local heuristics to generate flashcards, quizzes, and planner timetables, letting you evaluate all application functionalities instantly offline.

### 4. Running the Application
The root project folder has configured `concurrently` scripts to execute both servers in a single terminal.

From the root directory (`study buddy/`), execute:
```bash
npm start
```

This command triggers:
*   **Backend Server**: Booting up at [http://localhost:5000](http://localhost:5000)
*   **Frontend Client**: Spinning up Vite dev server at [http://localhost:5173](http://localhost:5173)

Open your browser and navigate to **[http://localhost:5173](http://localhost:5173)** to start studying!

---

## 🗄️ Database Schema Details (`mockDb.json`)

The application stores all data locally in `server/mockDb.json`. Below is the structural schema definition:

```json
{
  "users": [
    {
      "uid": "user-unique-id",
      "email": "student@example.com",
      "name": "Alex Student",
      "password": "plain-text-password-for-mock",
      "role": "student",
      "stats": {
        "documentsStudied": 5,
        "quizzesTaken": 2,
        "avgQuizScore": 85,
        "studyStreak": 3,
        "timeSpentMinutes": 120
      },
      "createdAt": "2026-06-25T17:34:00.000Z"
    }
  ],
  "documents": [
    {
      "id": "doc-unique-id",
      "name": "Cell_Biology_Chapter1.pdf",
      "size": 1048576,
      "type": "pdf",
      "ownerId": "user-unique-id",
      "uploadDate": "2026-06-25T17:35:00.000Z",
      "content": "Raw text extracted from PDF file...",
      "shortSummary": "Overview of Cellular components.",
      "detailedSummary": "Detailed summary describing ribosomes, nucleus, and mitochondria...",
      "bulletNotes": [
        "Mitochondria is the powerhouse of the cell.",
        "Ribosomes synthesize proteins."
      ],
      "keyConcepts": [
        {
          "concept": "Eukaryote",
          "definition": "An organism consisting of cells in which genetic material is DNA in the form of chromosomes contained within a distinct nucleus."
        }
      ],
      "quiz": [
        {
          "question": "Which organelle is responsible for synthesizing proteins?",
          "options": ["Ribosome", "Mitochondria", "Lysosome", "Golgi Apparatus"],
          "answer": 0,
          "type": "mcq"
        }
      ],
      "flashcards": [
        {
          "id": "fc-1",
          "front": "What is the primary function of mitochondria?",
          "back": "To generate chemical energy (ATP) through cellular respiration."
        }
      ]
    }
  ],
  "quizzes": [
    {
      "id": "quiz-rec-unique-id",
      "userId": "user-unique-id",
      "docId": "doc-unique-id",
      "docName": "Cell_Biology_Chapter1.pdf",
      "score": 4,
      "totalQuestions": 5,
      "timestamp": "2026-06-25T17:40:00.000Z"
    }
  ],
  "plans": [
    {
      "id": "plan-unique-id",
      "userId": "user-unique-id",
      "subject": "Biology",
      "examDate": "2026-07-15",
      "dailyHours": 2,
      "timetable": [
        {
          "day": "Monday",
          "task": "Review core syllabus and glossary terms for Biology.",
          "hours": 2
        }
      ],
      "createdAt": "2026-06-25T17:36:00.000Z"
    }
  ]
}
```

---

## 👩‍💻 Developer Roles & Access

*   **Student Account**: Upload files, chat with AI, take generated quizzes, review flashcards, generate study schedules, and track personalized metrics.
*   **Admin Account**:
    *   **Login Email**: `admin@studybuddy.com`
    *   **Login Password**: `admin123` (configured by default inside `mockDb.json`)
    *   **Access**: Review application diagnostic metrics, total files uploaded by all users, average system quiz scores, storage capacity tracking, and capability to delete user accounts and associated records.

---

## ⚖️ License
Distributed under the MIT License. See `LICENSE` for details.
