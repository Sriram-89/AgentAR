# Arthika AI — Frontend (Person 4: feat/core-ui)

## Quick Start
```bash
npm install
npm run dev
```
Open http://localhost:5174/

## Connecting to the Live FastAPI Backend
In `src/api/arthikaApi.js`, set:
```javascript
export const USE_MOCK_DATA = false;
const API_BASE_URL = 'http://localhost:8000/api';
```
