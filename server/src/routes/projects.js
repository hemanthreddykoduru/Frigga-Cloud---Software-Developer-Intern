const router = require('express').Router();
const ctrl = require('../controllers/projects');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createProjectSchema, updateProjectSchema, addMemberSchema } = require('../validators/projects');

router.get('/', auth, ctrl.list);
router.post('/', auth, validate(createProjectSchema), ctrl.create);
router.get('/:projectId', auth, ctrl.get);
router.patch('/:projectId', auth, validate(updateProjectSchema), ctrl.update);
router.delete('/:projectId', auth, ctrl.remove);
router.post('/:projectId/members', auth, validate(addMemberSchema), ctrl.addMember);
router.delete('/:projectId/members/:userId', auth, ctrl.removeMember);

module.exports = router;
