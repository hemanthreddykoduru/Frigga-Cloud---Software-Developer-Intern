const Project = require('../models/Project');
const Issue = require('../models/Issue');
const Comment = require('../models/Comment');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getProjectForMember, assertOwner, isMember } = require('../services/projectService');

const populate = (q) => q.populate('owner', 'name email').populate('members', 'name email');

exports.list = asyncHandler(async (req, res) => {
  const projects = await Project.find({ members: req.user._id }).sort({ createdAt: -1 });
  res.json({ projects });
});

exports.create = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...req.body,
    owner: req.user._id,
    members: [req.user._id],
  });
  res.status(201).json({ project });
});

exports.get = asyncHandler(async (req, res) => {
  await getProjectForMember(req.params.projectId, req.user);
  const project = await populate(Project.findById(req.params.projectId));
  res.json({ project });
});

exports.update = asyncHandler(async (req, res) => {
  const project = await getProjectForMember(req.params.projectId, req.user);
  assertOwner(project, req.user);
  Object.assign(project, req.body);
  await project.save();
  res.json({ project: await populate(Project.findById(project._id)) });
});

exports.remove = asyncHandler(async (req, res) => {
  const project = await getProjectForMember(req.params.projectId, req.user);
  assertOwner(project, req.user);
  const issueIds = await Issue.find({ project: project._id }).distinct('_id');
  await Comment.deleteMany({ issue: { $in: issueIds } });
  await Issue.deleteMany({ project: project._id });
  await project.deleteOne();
  res.status(204).end();
});

exports.addMember = asyncHandler(async (req, res) => {
  const project = await getProjectForMember(req.params.projectId, req.user);
  assertOwner(project, req.user);
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new AppError(404, 'No user with that email');
  if (isMember(project, user._id)) throw new AppError(409, 'User is already a member');
  project.members.push(user._id);
  await project.save();
  res.json({ project: await populate(Project.findById(project._id)) });
});

exports.removeMember = asyncHandler(async (req, res) => {
  const project = await getProjectForMember(req.params.projectId, req.user);
  assertOwner(project, req.user);
  if (String(project.owner?._id || project.owner) === String(req.params.userId)) {
    throw new AppError(400, 'Cannot remove the project owner');
  }
  project.members = project.members.filter((m) => String(m?._id || m) !== String(req.params.userId));
  await project.save();
  res.json({ project: await populate(Project.findById(project._id)) });
});
