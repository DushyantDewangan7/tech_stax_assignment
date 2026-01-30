const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    request_id: {
        type: String,
        required: true,
        unique: true
    },
    author: {
        type: String,
        required: true
    },
    action: {
        type: String,
        enum: ['PUSH', 'PULL_REQUEST', 'MERGE'],
        required: true
    },
    from_branch: {
        type: String,
        required: false // Optional, as pure PUSH might just have ref
    },
    to_branch: {
        type: String,
        required: false
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Event', eventSchema);
