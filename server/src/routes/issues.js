const router = require('express').Router();
const ctrl = require('../controllers/issues');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createIssueSchema, updateIssueSchema, statusSchema, listIssuesQuerySchema } = require('../validators/issues');

// Mounted at /api. Auth is applied per route (never router.use) so unknown paths still 404.
router.get('/projects/:projectId/issues', auth, validate(listIssuesQuerySchema, 'query'), ctrl.list);
router.post('/projects/:projectId/issues', auth, validate(createIssueSchema), ctrl.create);
router.get('/issues/:issueId', auth, ctrl.get);
router.patch('/issues/:issueId', auth, validate(updateIssueSchema), ctrl.update);
router.patch('/issues/:issueId/status', auth, validate(statusSchema), ctrl.updateStatus);
router.delete('/issues/:issueId', auth, ctrl.remove);

module.exports = router;
