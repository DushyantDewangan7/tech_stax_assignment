const express = require('express');
const router = express.Router();
const { handleWebhook, getEvents } = require('../controllers/webhookController');

router.post('/webhook/github', handleWebhook);
router.get('/api/events', getEvents);

module.exports = router;
