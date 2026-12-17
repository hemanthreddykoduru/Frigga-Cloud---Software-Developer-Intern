const router = require('express').Router();
const ctrl = require('../controllers/comments');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createCommentSchema } = require('../validators/comments');

// Mounted at /api. Auth is applied per route (never router.use).
router.get('/issues/:issueId/comments', auth, ctrl.list);
router.post('/issues/:issueId/comments', auth, validate(createCommentSchema), ctrl.create);
router.patch('/comments/:id', auth, validate(createCommentSchema), ctrl.update);
router.delete('/comments/:id', auth, ctrl.remove);

module.exports = router;
