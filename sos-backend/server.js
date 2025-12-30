
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3001; // Using a port different from the frontend dev server

app.use(cors());
app.use(bodyParser.json());

app.post('/api/sos', (req, res) => {
  const { location, user } = req.body;
  
  if (!location || !location.lat || !location.lng) {
    return res.status(400).json({ message: 'Location data is required.' });
  }

  console.log('================================');
  console.log('🚨 EMERGENCY SOS ALERT RECEIVED 🚨');
  console.log('Timestamp:', new Date().toISOString());
  console.log('User:', user || 'John Doe');
  console.log(`Location: Lat ${location.lat}, Lng ${location.lng}`);
  console.log('Google Maps Link:', `https://www.google.com/maps?q=${location.lat},${location.lng}`);
  console.log('================================');
  console.log('Simulating notification to emergency contacts...');

  // In a real application, you would trigger SMS (Twilio), push notifications, etc.
  
  res.status(200).json({ message: 'SOS alert received and processed.' });
});

app.listen(port, () => {
  console.log(`ElderlyEase SOS Backend listening at http://localhost:${port}`);
});
