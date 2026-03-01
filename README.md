# TBF Lead Research Tool

A lightweight web app for uploading an Excel lead sheet, researching each combat sports brand website, and generating personalized cold email drafts with a pain map and manufacturing fixes.

## Features

- Upload `.xlsx` lead sheets
- Preview the first 10 rows
- Map columns (brand, website, contact email, optional notes + category)
- Configure tone, product focus, and max leads per run (capped at 30)
- Generate pain maps, fixes, and email drafts
- Export results to CSV

## Tech Stack

- Node.js + Express backend
- Plain HTML + minimal JS frontend
- Excel parsing with `xlsx`
- Crawling with `undici` + `cheerio`
- OpenAI API via environment variables

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file (optional for local OpenAI usage):

```bash
OPENAI_API_KEY=your_api_key_here
MODEL=gpt-4o-mini
```

3. Run the app:

```bash
npm start
```

4. Visit `http://localhost:3000` in your browser.

## Deploy on Vercel

1. Push this repository to GitHub.
2. In Vercel, create a new project and import the repo.
3. Set environment variables in Vercel Project Settings:
   - `OPENAI_API_KEY`
   - `MODEL` (optional, defaults can be set by your code/env)
4. Deploy.

This project includes `vercel.json` and an `api/index.js` serverless entry that serves both API routes and static frontend files.

## Running Tests + Lint

```bash
npm test
npm run lint
```

## Notes

- The crawler caps at 10 pages per lead (8 product + 2 support pages).
- Each page fetch uses a 12s timeout.
- If no evidence is found on-site, the email switches to a question-based tone and evidence is labeled "not found".
- Concurrency is limited to 2 leads at a time and 30 leads per run.

## Folder Structure

```
public/       # Frontend HTML/CSS/JS
src/          # Backend modules
tests/        # Jest tests
server.js     # Express server
```
