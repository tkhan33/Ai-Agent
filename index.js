const express = require('express');
const bodyParser = require('body-parser');
const twilio = require('twilio');
require('dotenv').config();

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const FROM = process.env.TWILIO_PHONE_NUMBER;
const FORWARD = process.env.FORWARD_TO_NUMBER || ''; // optional

app.get('/', (_req, res) => res.status(200).send('Callbot online'));

// Twilio will POST here on incoming call
app.post('/webhook/calls', (req, res) => {
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const twiml = new VoiceResponse();
  const digits = req.body.Digits;

  if (!digits) {
    const gather = twiml.gather({
      input: 'dtmf',
      numDigits: 1,
      timeout: 5,
      action: '/webhook/calls',
      method: 'POST'
    });
    gather.say('Hey! You have reached Nextbit A I. Press 1 to talk to us. Press 2 to leave a message.');
    twiml.say('No input detected. Goodbye!');
    twiml.hangup();
  } else if (digits === '1') {
    if (FORWARD) {
      const dial = twiml.dial({ callerId: FROM, timeout: 20 });
      dial.number(FORWARD);
    } else {
      twiml.say('Forward number not set. Try again later.');
      twiml.hangup();
    }
  } else if (digits === '2') {
    twiml.say('Please leave your message after the beep. Press pound when finished.');
    twiml.record({
      maxLength: 120,
      playBeep: true,
      action: '/webhook/voicemail',
      method: 'POST',
      finishOnKey: '#'
    });
    twiml.say('Thanks. Goodbye!');
    twiml.hangup();
  } else {
    twiml.say('Invalid choice. Goodbye.');
    twiml.hangup();
  }

  res.type('text/xml').send(twiml.toString());
});

// Twilio posts voicemail details here
app.post('/webhook/voicemail', (req, res) => {
  console.log('Voicemail from:', req.body.From, 'Recording:', req.body.RecordingUrl);
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const twiml = new VoiceResponse();
  twiml.say('Your message has been received. Goodbye!');
  twiml.hangup();
  res.type('text/xml').send(twiml.toString());
});

app.listen(PORT, () => console.log(`Server on ${PORT}`));