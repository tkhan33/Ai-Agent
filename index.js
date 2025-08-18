// index.js (CommonJS) — ready to deploy on Railway
const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

// Parse incoming requests (Twilio sends x-www-form-urlencoded by default)
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// --- Basic health check so Railway marks service healthy ---
app.get("/health", (_req, res) => res.status(200).send("ok"));

// --- Optional root route ---
app.get("/", (_req, res) => {
  res.status(200).send("AI Cold Calling Agent: server is running.");
});

// --- Twilio Voice webhook ---
// Set this URL in Twilio: POST https://<your-railway-domain>/twilio/voice
app.post("/twilio/voice", (req, res) => {
  // If you want a simple shared secret check, uncomment below and set WEBHOOK_SECRET in Railway
  // if (process.env.WEBHOOK_SECRET && req.get("x-webhook-secret") !== process.env.WEBHOOK_SECRET) {
  //   return res.status(401).send("unauthorized");
  // }

  // Minimal TwiML response (replace with your AI logic later)
  res.type("text/xml");
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice">Hello! Your AI cold calling agent is live.</Say>
  <Pause length="1"/>
  <Say voice="alice">This is a test message from your deployed server.</Say>
</Response>`);
});

// --- Optional: Twilio status callback endpoint (logs call lifecycle events) ---
app.post("/twilio/status", (req, res) => {
  console.log("Twilio status event:", req.body);
  res.sendStatus(200);
});

// --- Start server on Railway-assigned port ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  if (process.env.PUBLIC_BASE_URL) {
    console.log(`Public URL: ${process.env.PUBLIC_BASE_URL}`);
    console.log(`Health: ${process.env.PUBLIC_BASE_URL}/health`);
    console.log(`Voice Webhook: POST ${process.env.PUBLIC_BASE_URL}/twilio/voice`);
  }
});
