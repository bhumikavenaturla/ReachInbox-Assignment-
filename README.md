# ReachInbox - Onebox Email Aggregator (Scaffold)

This repository is a **scaffolded implementation** for the ReachInbox assignment.
It includes a TypeScript Node.js backend skeleton (with IMAP real-time sync hooks),
a simple React + TypeScript frontend, and Docker Compose for Elasticsearch.

**Important:** This scaffold is intended to be a working starting point. You must
provide real IMAP credentials and an OpenAI (or other LLM) API key to enable full AI features.

## What's included
- `backend/` - TypeScript Express server with IMAP sync module, Elasticsearch indexing, Slack/webhook triggers.
- `frontend/` - React + TypeScript app to view/search emails and mark Interested.
- `docker-compose.yml` - Elasticsearch service (local).
- `postman_collection.json` - Postman collection with sample endpoints.

## Quick start (development)
1. Install Docker and Docker Compose.
2. Start Elasticsearch:
   ```
   docker-compose up -d
   ```
3. Backend:
   ```
   cd backend
   npm install
   npm run build
   # configure env in backend/.env (see .env.example)
   npm run dev
   ```
4. Frontend:
   ```
   cd frontend
   npm install
   npm start
   ```

## Notes & Next steps
- Replace placeholders in `backend/.env` with your IMAP account credentials, Slack webhook, and optional LLM API key.
- The IMAP sync module uses `node-imap` and opens IDLE connections — ensure the IMAP server supports IDLE.
- Elasticsearch mapping and indexing are implemented in `backend/src/elasticsearch.ts`.
- AI classification is provided as a simple rule-based classifier and a placeholder function `classifyWithLLM` which you can implement using OpenAI or another LLM.

## Submission checklist
- Push to private GitHub and grant access to `Mitrajit` and `sarvagya-chaudhary`.
- Update README with a short demo video link (<=5 min).
- Provide Postman collection to demonstrate backend features.
