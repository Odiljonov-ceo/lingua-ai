# LINGUA AI — Russian Fluency Studio

A responsive Progressive Web App (PWA) for an advanced Russian learner. The interface is in English, the AI tutor practices primarily in Russian and explains corrections in Uzbek (Latin script).

## Included
- Premium dark responsive UI for desktop and mobile
- AI tutor with conversation, debate, grammar, business and pronunciation modes
- Lesson library, phrase of the day, saved vocabulary and local progress dashboard
- Browser speech-to-text dictation where supported
- PWA manifest, install prompt and offline caching for the app shell
- Node.js backend that keeps your OpenAI API key on the server

## Requirements
- Node.js 20+ recommended
- An OpenAI API key (API usage is billed separately from a ChatGPT subscription)

## Run locally
1. Extract this ZIP.
2. Copy `.env.example` to `.env`.
3. Open `.env` and replace `your_api_key_here` with your API key.
4. In a terminal, from this project folder, run:

   ```bash
   npm start
   ```

5. Open http://localhost:3000 in Chrome.

No npm packages are required; the server uses Node's built-in modules and `fetch`.

## Install on a device
- **Windows / Android / Chrome:** serve the app over HTTPS (localhost is allowed for local testing), open it in Chrome or Edge, then choose the browser's Install app option. On Android, use the browser menu → Install app / Add to Home screen.
- **iPhone:** host it over HTTPS, open in Safari, tap Share → Add to Home Screen.
- For public deployment, use a Node-capable host and set `OPENAI_API_KEY` and `OPENAI_MODEL` as environment variables in the host dashboard. Do not publish your `.env` file or expose your API key in frontend code.

## AI configuration
The backend calls the OpenAI Responses API. The default model is `gpt-6.2-astra`; change `OPENAI_MODEL` in `.env` to a model available to your API project if needed. API reference: https://developers.openai.com/api/reference/resources/responses/methods/create

## Important notes
- The downloaded project is the application source code, not a hosted public website or app-store package.
- AI chat requires a valid API key and internet access.
- Voice dictation depends on browser speech-recognition support. It may not work in every browser or device.
- Progress and saved words are stored in this browser on this device. This starter version does not include user accounts or cloud sync.
- Offline caching covers the app shell; AI chat still requires an internet connection.

## Suggested production upgrades
Add authentication, cloud-synced learning history, server-side rate limiting, privacy policy, usage limits, and a managed deployment before sharing publicly.
