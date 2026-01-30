const Event = require('../models/Event');

// @desc    Handle incoming GitHub webhook
// @route   POST /webhook/github
// @access  Public
const handleWebhook = async (req, res) => {
    try {
        const githubEvent = req.headers['x-github-event'];
        const payload = req.body;

        if (githubEvent === 'push') {
            const headCommit = payload.head_commit;
            // Guards for empty pushes (e.g. branch creation without commits might have diff payload, or just safety)
            // If no commits, maybe skip or handle differently. 
            // The prompt asks for request_id = commit hash. If no head_commit, we can't fulfill.
            if (!headCommit) {
                return res.status(200).json({ message: 'Push ignored (no head commit)' });
            }

            const branch = payload.ref ? payload.ref.replace('refs/heads/', '') : 'unknown';

            const newEvent = new Event({
                request_id: headCommit.id,
                author: payload.pusher.name,
                action: 'PUSH',
                from_branch: null, // Explicitly requested as null
                to_branch: branch,
                timestamp: headCommit.timestamp // UTC timestamp from commit
            });

            await newEvent.save();
            console.log(`Saved PUSH event: ${headCommit.id} to ${branch}`);
            return res.status(200).json({ message: 'Push processed' });
        } else if (githubEvent === 'pull_request') {
            const { action: prAction, pull_request } = payload;

            if (prAction === 'opened') {
                const newEvent = new Event({
                    request_id: String(pull_request.id),
                    author: pull_request.user.login,
                    action: 'PULL_REQUEST',
                    from_branch: pull_request.head.ref,
                    to_branch: pull_request.base.ref,
                    timestamp: pull_request.created_at // UTC string from GitHub
                });

                await newEvent.save();
                console.log(`Saved PULL_REQUEST event: ${pull_request.id} by ${pull_request.user.login}`);
                return res.status(200).json({ message: 'PR processed' });
            } else if (prAction === 'closed' && pull_request.merged) {
                const newEvent = new Event({
                    request_id: String(pull_request.id), // Same ID as PR, or maybe verify if unique constraint hits? 
                    // PR ID is unique per PR. If we use PR ID for both open and merge, we might hit unique constraint on request_id if I used valid PR ID previously.
                    // The schema has `request_id` as unique. 
                    // If I used `pull_request.id` for OPEN event, I cannot use it for MERGE event if it's the same.
                    // GitHub `pull_request.id` is the stable ID of the PR object.
                    // The prompt says "request_id (String)". For PUSH it was commit hash.
                    // For OPEN it was PR ID. 
                    // For MERGE, if I reuse PR ID, it will duplicate.
                    // Maybe append action? or Use `deliveryId`?
                    // Re-reading Prompt 2.1: "request_id (String)... unique".
                    // Prompt 3.1 said "request_id = pull request ID".
                    // Prompt 4.1 (Merge) doesn't specify request_id format, just generally "Save as separate record".
                    // Actually, wait. "request_id = pull request ID" was for Opened Logic.
                    // For Merge Logic, if I use the same ID, it fails.
                    // I will append "_merge" to the ID or use delivery ID if available, but prompt implied semantic mapping.
                    // Let's use `${pull_request.id}_merge` to ensure uniqueness while keeping reference.
                    request_id: `${pull_request.id}_merge`,
                    author: pull_request.merged_by ? pull_request.merged_by.login : 'unknown',
                    action: 'MERGE',
                    from_branch: pull_request.head.ref,
                    to_branch: pull_request.base.ref,
                    timestamp: pull_request.merged_at // UTC string
                });

                await newEvent.save();
                console.log(`Saved MERGE event: ${pull_request.id} merged by ${newEvent.author}`);
                return res.status(200).json({ message: 'PR Merge processed' });
            }

            return res.status(200).json({ message: 'PR event ignored (not opened)' });
        }

    } catch (error) {
        // Handle duplicate request_id (idempotency) gracefully?
        if (error.code === 11000) {
            console.warn('Duplicate event detected, ignoring.');
            return res.status(200).json({ message: 'Duplicate event ignored' });
        }
        console.error('Error handling webhook:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get latest webhook events (polling)
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ timestamp: -1 }).limit(20);
        res.status(200).json(events);
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    handleWebhook,
    getEvents
};
