# MongoDB Document Structure & Mongoose Schemas

This document outlines the database design, document models, fields, types, and schema validations implemented in the MongoDB database (`studyplannerfinal`) via Mongoose.

---

## 🗺️ Relationship Diagram

All data models utilize a **one-to-many relationship** linked to the `User` schema using MongoDB ObjectIDs (`mongoose.Schema.Types.ObjectId`).

```mermaid
erDiagram
    User ||--o{ Task : owns
    User ||--o{ Note : writes
    User ||--o{ Quiz : creates
    User ||--o{ Flashcard : creates

    User {
        ObjectId _id PK
        string name
        string email UK
        string password
        date createdAt
        date updatedAt
    }

    Task {
        ObjectId _id PK
        string title
        string subject
        string notes
        date dueDate
        boolean isCompleted
        ObjectId user FK
        date createdAt
        date updatedAt
    }

    Note {
        ObjectId _id PK
        string title
        string content
        string subject
        boolean isPinned
        ObjectId user FK
        date createdAt
        date updatedAt
    }

    Quiz {
        ObjectId _id PK
        string title
        string subject
        array questions
        ObjectId user FK
        date createdAt
        date updatedAt
    }

    Flashcard {
        ObjectId _id PK
        string front
        string back
        string subject
        ObjectId user FK
        date createdAt
        date updatedAt
    }
```

---

## 🗄️ Collections Detail

### 1. Users Collection (`users`)
Stores registered student accounts. Passwords are encrypted before saving using `bcryptjs` (salt factor 10) in a pre-save Mongoose hook.

- **Schema Fields**:
  - `name` (String): Required. The user's display name.
  - `email` (String): Required, Unique, lowercase trim. The user's account and login identifier.
  - `password` (String): Required. Bcrypt-hashed string.
- **Mongoose Configuration**:
  - `timestamps: true` (adds `createdAt` and `updatedAt` Date ISO strings automatically).

**Example Document**:
```json
{
  "_id": "603d21f8a846c4295c478a21",
  "name": "Jane Doe",
  "email": "jane@student.com",
  "password": "$2a$10$X8K7fW.fH9Z...hashedPassword...",
  "createdAt": "2026-06-18T04:10:00.000Z",
  "updatedAt": "2026-06-18T04:10:00.000Z",
  "__v": 0
}
```

---

### 2. Tasks Collection (`tasks`)
Stores tasks created by users to fill their Study Agenda and schedule trackers.

- **Schema Fields**:
  - `title` (String): Required, trimmed.
  - `subject` (String): Required, trimmed.
  - `notes` (String): Default: `""`. Additional assignment notes.
  - `dueDate` (Date): Optional. Date object representing task deadline.
  - `isCompleted` (Boolean): Default: `false`. Status of completion.
  - `user` (ObjectId): Required. Reference to `User` collection.
- **Mongoose Configuration**:
  - `timestamps: true`

**Example Document**:
```json
{
  "_id": "603d220ea846c4295c478a22",
  "title": "Solve chemistry assignment problems",
  "subject": "Chemistry",
  "notes": "Chapter 4, exercise questions 1-15.",
  "dueDate": "2026-06-21T00:00:00.000Z",
  "isCompleted": false,
  "user": "603d21f8a846c4295c478a21",
  "createdAt": "2026-06-18T04:12:00.000Z",
  "updatedAt": "2026-06-18T04:12:00.000Z",
  "__v": 0
}
```

---

### 3. Notes Collection (`notes`)
Stores study notes created in the Markdown Notebook.

- **Schema Fields**:
  - `title` (String): Required, trimmed. Default: `"Untitled Note"`.
  - `content` (String): Default: `""`. The raw text body (supports markdown formatting).
  - `subject` (String): Trimmed. Default: `"General"`.
  - `user` (ObjectId): Required. Reference to `User` collection.
  - `isPinned` (Boolean): Default: `false`. Pin state to keep notes sorted at the top of the gallery grid.
- **Mongoose Configuration**:
  - `timestamps: true`

**Example Document**:
```json
{
  "_id": "603d2222a846c4295c478a23",
  "title": "Mitochondria Notes",
  "subject": "Biology",
  "content": "# Cell Biology\n- Mitochondria is the **powerhouse of the cell**.",
  "isPinned": true,
  "user": "603d21f8a846c4295c478a21",
  "createdAt": "2026-06-18T04:15:00.000Z",
  "updatedAt": "2026-06-18T04:18:00.000Z",
  "__v": 0
}
```

---

### 4. Quizzes Collection (`quizzes`)
Stores multiple-choice sheets created by users to review their syllabus topics.

- **Question Sub-schema (`QuestionSchema`)**:
  - `questionText` (String): Required, trimmed.
  - `options` ([String]): Required. Array of choices. Custom validation ensures `options.length >= 2`.
  - `correctOptionIndex` (Number): Required. Index of the correct choice. Custom validation ensures `min: 0`.
- **Schema Fields**:
  - `title` (String): Required, trimmed.
  - `subject` (String): Required, trimmed.
  - `questions` ([QuestionSchema]): Required. Array of question objects. Custom validation ensures `questions.length > 0`.
  - `user` (ObjectId): Required. Reference to `User` collection.
- **Mongoose Configuration**:
  - `timestamps: true`

**Example Document**:
```json
{
  "_id": "603d2250a846c4295c478a24",
  "title": "MERN Quiz",
  "subject": "Computer Science",
  "questions": [
    {
      "_id": "603d2250a846c4295c478a25",
      "questionText": "What does MongoDB store data as?",
      "options": ["SQL tables", "BSON documents", "Graph nodes"],
      "correctOptionIndex": 1
    }
  ],
  "user": "603d21f8a846c4295c478a21",
  "createdAt": "2026-06-18T04:20:00.000Z",
  "updatedAt": "2026-06-18T04:20:00.000Z",
  "__v": 0
}
```

---

### 5. Flashcards Collection (`flashcards`)
Stores study flashcard card decks.

- **Schema Fields**:
  - `front` (String): Required, trimmed. Text showing on the card face.
  - `back` (String): Required, trimmed. Text showing on card back (answer key).
  - `subject` (String): Required, trimmed.
  - `user` (ObjectId): Required. Reference to `User` collection.
- **Mongoose Configuration**:
  - `timestamps: true`

**Example Document**:
```json
{
  "_id": "603d226ba846c4295c478a26",
  "front": "H2O",
  "back": "Water molecule, composed of 2 Hydrogen and 1 Oxygen.",
  "subject": "Chemistry",
  "user": "603d21f8a846c4295c478a21",
  "createdAt": "2026-06-18T04:22:00.000Z",
  "updatedAt": "2026-06-18T04:22:00.000Z",
  "__v": 0
}
```
