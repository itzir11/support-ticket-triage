# Support Ticket Triage System

**Author:** Ishika Rohilla

A full-stack application that analyzes support tickets using local NLP/heuristic-based logic, persists them in SQLite, and displays results in a React UI. **No external AI APIs are used.**

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express + TypeScript |
| Frontend | React + Vite + TypeScript |
| Database | SQLite (better-sqlite3) |
| Testing | Vitest |
| Containerization | Docker + docker-compose |

## Quick Start

### Docker (Recommended)

One command to run everything:

```bash
docker-compose up --build
```

This builds both backend and frontend Docker images, starts the containers, and the app is ready to use:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

> The frontend is served via Nginx which also proxies `/api/*` requests to the backend. SQLite data is persisted in the `./data/` volume so it survives container restarts.

### Local Development

**Backend:**
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:3001
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Running Tests

```bash
cd backend
npm test
```

## API Endpoints

### POST /api/tickets/analyze

Analyze a support ticket message.

**Request:**
```json
{ "message": "I can't log in to my account and this is urgent!" }
```

**Response (201):**
```json
{
  "id": 1,
  "message": "I can't log in to my account and this is urgent!",
  "category": "Account",
  "priority": "P1",
  "urgency": true,
  "confidence": 0.72,
  "keywords": ["log in", "account"],
  "signals": ["high: not working", "urgency_boost_applied", "urgency_keyword: urgent"],
  "created_at": "2026-04-03T12:00:00Z"
}
```

### GET /api/tickets?limit=50

Returns previously analyzed tickets (latest first).

## Architecture

```
┌─────────────────┐       ┌──────────────────────────────────────────┐
│   React UI      │       │           Backend (Express)              │
│   (Port 3000)   │◄─────►│                                          │
│                 │ REST  │  Controller → Service → Analyzer         │
│  - TicketForm   │       │                    ↓                     │
│  - ResultPanel  │       │              SQLite DB                   │
│  - TicketList   │       │           (Port 3001)                    │
└─────────────────┘       └──────────────────────────────────────────┘
```

### Backend Structure (Separation of Concerns)

```
backend/src/
├── index.ts                 # Express app entry point
├── config/keywords.ts       # Config-driven keyword rules
├── controllers/             # Route handlers (HTTP layer)
├── services/                # Business logic orchestration
├── analyzer/                # NLP classification engine
│   ├── classifier.ts        # Category classification
│   ├── prioritizer.ts       # Priority scoring (P0-P3)
│   ├── urgencyDetector.ts   # Urgency keyword detection
│   └── index.ts             # Orchestrator + security escalation
├── db/database.ts           # SQLite setup & queries
├── middleware/validation.ts # Input validation
└── types/index.ts           # Shared TypeScript types
```

## Classification Engine

The NLP engine uses a **keyword-based heuristic approach** with config-driven rules:

1. **Classification**: Message is matched against keyword lists per category. Multi-word matches get higher weight. The highest-scoring category wins; falls back to "Other" if no strong match.

2. **Categories**: Billing, Technical, Account, Feature Request, Security, Other

3. **Urgency Detection**: Scans for predefined urgency terms (urgent, asap, down, outage, blocking, etc.)

4. **Priority Scoring**: Checks severity signals from critical → low. Urgency keywords boost priority by one level.
   - P0 (Critical): data loss, system down, complete outage
   - P1 (High): blocking, not working, broken
   - P2 (Medium): slow, intermittent
   - P3 (Low): minor, cosmetic, suggestion

5. **Confidence Score**: Ratio of matched keywords normalized to a 0-1 scale, with an ambiguity penalty when multiple categories score closely.

## Custom Rule: Security Escalation

**Rule**: Any ticket containing security-related keywords (breach, hack, vulnerability, unauthorized, compromised, data leak, phishing, etc.) automatically:

- Gets classified as **"Security"** category (overrides other classifications)
- Gets a minimum priority of **P1** (escalated to **P0** if urgency keywords are also present)
- Receives a special signal: `"security_escalation_applied"`

**Rationale**: Security incidents require immediate attention regardless of other signals. In real-world support triage, security issues are always fast-tracked to prevent data breaches, minimize damage, and comply with incident response procedures. A ticket mentioning "unauthorized access" should never be deprioritized to P3 just because it lacks other severity signals.

**Demo examples:**
- `"I noticed unauthorized access to my account"` → Security, P1
- `"URGENT: Security breach detected, data leak happening now!"` → Security, P0
- `"Someone hacked our admin panel and stole user data"` → Security, P1

## Database Schema

```sql
CREATE TABLE tickets (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  message     TEXT NOT NULL,
  category    TEXT NOT NULL,
  priority    TEXT NOT NULL,
  urgency     INTEGER NOT NULL DEFAULT 0,
  confidence  REAL NOT NULL,
  keywords    TEXT NOT NULL,     -- JSON array
  signals     TEXT NOT NULL,     -- JSON array
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Test Results

```
 ✓ tests/classifier.test.ts (8 tests)
 ✓ tests/prioritizer.test.ts (7 tests)
 ✓ tests/urgencyDetector.test.ts (5 tests)
 ✓ tests/securityEscalation.test.ts (5 tests)

 Test Files  4 passed (4)
      Tests  25 passed (25)
```

## Reflection

### Design Decisions

1. **Keyword-based classification over ML**: Given the constraint of no external AI APIs and the scope of the assignment, a weighted keyword matching approach provides predictable, explainable results. Each classification decision can be traced back to specific keyword matches. This also keeps the Docker image lightweight — no model files or ML dependencies needed.

2. **Config-driven rules**: All keywords and severity signals are centralized in `config/keywords.ts`. This makes the system easy to tune — adding a new category or adjusting thresholds requires no code changes, only config updates. In a production system, this config could be loaded from a database or YAML file for runtime updates.

3. **Security escalation as custom rule**: Chose this because it demonstrates a real-world triage pattern where certain ticket types override normal classification flow — exactly the kind of business logic that makes or breaks a support system.

4. **Separation of concerns**: The backend follows a clean layered architecture: Controllers handle HTTP concerns, Services orchestrate business logic, and Analyzers handle the classification logic. This makes each layer independently testable and swappable (e.g., replacing the keyword classifier with an ML model would only touch the analyzer layer).

### Why This Data Model

I chose a **single denormalized `tickets` table** in **SQLite** for the following reasons:

- **SQLite**: Zero-configuration, file-based, no separate database service needed in Docker. For a support triage tool with moderate write volume, SQLite handles thousands of writes/second which far exceeds the need. The `better-sqlite3` library gives synchronous, fast access without the overhead of an ORM.
- **Denormalized columns**: Since tickets are write-once/read-many, storing `category`, `priority`, `urgency`, and `confidence` as flat columns enables fast reads and simple queries without JOINs.
- **JSON arrays for `keywords` and `signals`**: These are variable-length display data. Using JSON strings avoids a separate many-to-many table for what is essentially read-only metadata. SQLite handles JSON well, and we parse them back to arrays in the application layer.
- **`created_at` with DEFAULT CURRENT_TIMESTAMP**: Automatic timestamping means the backend doesn't need to worry about timezone logic — the database handles it consistently.

### Why This API Structure

- **`POST /api/tickets/analyze`**: A single endpoint that accepts the message, runs the full analysis pipeline, persists the result, and returns everything in one response. I chose POST (not PUT/PATCH) because each submission creates a new resource. Returning 201 with the full ticket object means the frontend doesn't need a follow-up GET request — reducing round trips and keeping the UI responsive.
- **`GET /api/tickets`**: A simple list endpoint with a `limit` query parameter. I opted for limit-based pagination over cursor-based because the dataset is small and this keeps the implementation straightforward. Tickets are always returned newest-first since that's what a triage dashboard needs.
- **`/api/` prefix**: All routes are under `/api/` to cleanly separate backend endpoints from frontend static files when served behind Nginx in Docker.
- **Input validation as middleware**: Validation logic (`min 10 chars, max 5000 chars`) lives in a separate middleware rather than in the controller. This keeps controllers thin and makes validation rules reusable and independently testable.

### Why This Classification Approach

- **Weighted keyword matching**: Multi-word phrases (e.g., "not working", "data leak") receive higher weight than single keywords because they carry more specific intent. This reduces false positives from generic words like "fix" or "add".
- **Priority scoring from severity signals**: Rather than assigning priority based on category alone, the system checks for independent severity signals ("system down", "data loss", "blocking") and stacks them. This means a billing ticket can still be P0 if it mentions a production outage.
- **Confidence with ambiguity penalty**: The confidence score isn't just "how many keywords matched" — it also penalizes ambiguous tickets where two categories score closely. This gives the user a realistic sense of how certain the classification is.

### Trade-offs

- **Keyword matching vs. ML**: Keyword-based classification is simple and explainable but can miss context, sarcasm, and nuanced language. An ML model (TF-IDF + Naive Bayes, or a local transformer) would be more accurate but adds complexity and dependency overhead.
- **Confidence score**: The current confidence calculation is heuristic-based. A proper confidence score would require a probabilistic model, but the heuristic gives a useful "ballpark" indication.
- **Substring matching**: The system checks for substring matches which can sometimes produce false positives (e.g., "account" matching in "accountability"). Word-boundary regex matching would be more precise but slower and harder to configure.
- **No separate frontend tests**: Given the time scope, I focused unit tests on the classification engine (the core logic) rather than adding React component tests. The backend tests give the most value per test since they validate correctness of the classification pipeline.

### Limitations

- No support for multi-language tickets
- No learning from user feedback (no feedback loop to correct misclassifications)
- Confidence scores are heuristic approximations, not true statistical confidence
- No pagination on the ticket list (limit-based only)
- Substring matching can cause occasional false positives

### What I Would Improve With More Time

1. **TF-IDF + Naive Bayes classifier**: Train on a labeled dataset for more accurate, context-aware classification
2. **Feedback loop**: Let support agents mark misclassifications to improve the system over time
3. **Word-boundary matching**: Use regex `\b` word boundaries to eliminate false positive substring matches
4. **Full-text search**: Add search/filter capabilities to the ticket list
5. **WebSocket updates**: Real-time ticket list updates instead of page-level refresh
6. **Cursor-based pagination**: Proper pagination for the ticket list as data grows
7. **E2E tests**: Add Playwright or Cypress tests for the full UI flow
8. **Rate limiting**: Protect the API from abuse with express-rate-limit
