String Analyzer Service — HNG13 Stage 1

Overview
A RESTful API that analyzes strings and stores computed properties:
- length (number of characters)
- is_palindrome (case-insensitive)
- unique_characters (count of distinct characters)
- word_count (whitespace-separated words)
- sha256_hash (used as unique id)
- character_frequency_map (counts per character)

All endpoints conform to the Stage 1 task spec.

Stack
- Node.js, Express
- MongoDB (Mongoose)
- Joi (validation)
- dotenv for env vars

Files
- server.js - app entry
- config/db.js - MongoDB connection
- models/StringModel.js - Mongoose model
- controllers/stringsController.js - all endpoint logic
- routes/stringsRoutes.js - routes (base path `/strings`)
- utils/analyzer.js - computes properties
- utils/nlpParser.js - natural-language -> filters
- middlewares/errorHandler.js - generic error handler

Setup (local)
1. Clone repo
2. `cd string-analyzer`
3. `cp .env.example .env` and set `MONGO_URI` (MongoDB Atlas connection string)
4. `npm install`
5. `npm run dev` (requires nodemon) or `npm start`
6. Server will run at `http://localhost:5000`
7. `npm install express joi mongoose --save-dev nodemon`
Environment variables
- `MONGO_URI` - required (MongoDB connection)
- `PORT` - optional (defaults to 5000)

Endpoints (exact behavior & status codes per task)

1) Create / Analyze String
`POST /strings`
Body:
```json
{ "value": "string to analyze" }
Responses:

201 Created — returns:

json

{
  "id": "sha256_hash_value",
  "value": "string to analyze",
  "properties": {
    "length": 17,
    "is_palindrome": false,
    "unique_characters": 12,
    "word_count": 3,
    "sha256_hash": "abc123...",
    "character_frequency_map": { "s": 2, "t": 3, "r": 2 }
  },
  "created_at": "2025-08-27T10:00:00Z"
}
409 Conflict — string already exists

400 Bad Request — invalid body or missing value

422 Unprocessable Entity — value must be string

2) Get Specific String
GET /strings/{string_value}

200 OK — returns object like above

404 Not Found — not found

3) Get All Strings with Filtering
GET /strings?is_palindrome=true&min_length=5&max_length=20&word_count=2&contains_character=a
Query parameters:

is_palindrome (true|false)

min_length (integer)

max_length (integer)

word_count (integer)

contains_character (single character)
Responses:

200 OK:

json
{
  "data": [ /* records */ ],
  "count": 15,
  "filters_applied": { /* same as request params parsed */ }
}
400 Bad Request — invalid query parameter values or types

4) Natural Language Filtering
GET /strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings

200 OK returns:

json

{
  "data": [...],
  "count": 3,
  "interpreted_query": {
    "original": "all single word palindromic strings",
    "parsed_filters": { "word_count": 1, "is_palindrome": true }
  }
}
400 Bad Request — unable to parse

422 Unprocessable Entity — parsed but conflicting filters (e.g. min > max)

The parser supports the example queries in the task (heuristic rules).

5) Delete String
DELETE /strings/{string_value}

204 No Content — success (empty body)

404 Not Found — string not present

Example curl tests

Create:
curl -X POST http://localhost:5000/strings \
 -H "Content-Type: application/json" \
 -d '{"value":"racecar"}'

Get specific:
curl http://localhost:5000/strings/racecar

Get filtered:
curl "http://localhost:5000/strings?is_palindrome=true&min_length=3"

Natural-language:
curl "http://localhost:5000/strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings"

Delete:
curl -X DELETE http://localhost:5000/strings/racecar -i