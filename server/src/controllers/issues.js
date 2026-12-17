const Issue = require('../models/Issue');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getProjectForMember, sameId } = require('../services/projectService');
const {
  assertTransition,
  loadIssueForMember,
  assertAssigneeIsMember,
  buildIssueFilter,
  POPULATE,
} = require('../services/issueService');

exports.list = asyncHandler(async (req, res) => {
  const project = await getProjectForMember(req.params.projectId, req.user);
  const issues = await Issue.find(buildIssueFilter(project._id, req.query))
    .sort({ createdAt: -1 })
    .limit(500)
    .populate(POPULATE);
  res.json({ issues });
});

exports.create = asyncHandler(async (req, res) => {
  const project = await getProjectForMember(req.params.projectId, req.user);
  assertAssigneeIsMember(project, req.body.assignee);
  const issue = await Issue.create({ ...req.body, project: project._id, reporter: req.user._id });
  await issue.populate(POPULATE);
  res.status(201).json({ issue });
});

exports.get = asyncHandler(async (req, res) => {
  const { issue } = await loadIssueForMember(req.params.issueId, req.user);
  await issue.populate(POPULATE);
  res.json({ issue });
});

exports.update = asyncHandler(async (req, res) => {
  const { issue, project } = await loadIssueForMember(req.params.issueId, req.user);
  if (req.body.assignee !== undefined) assertAssigneeIsMember(project, req.body.assignee);
  Object.assign(issue, req.body);
  await issue.save();
  await issue.populate(POPULATE);
  res.json({ issue });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { issue } = await loadIssueForMember(req.params.issueId, req.user);
  assertTransition(issue.status, req.body.status);
  issue.status = req.body.status;
  await issue.save();
  await issue.populate(POPULATE);
  res.json({ issue });
});

// Only the reporter or the project owner may delete an issue.
exports.remove = asyncHandler(async (req, res) => {
  const { issue, project } = await loadIssueForMember(req.params.issueId, req.user);
  const allowed = sameId(issue.reporter, req.user._id) || sameId(project.owner, req.user._id);
  if (!allowed) throw new AppError(403, 'Only the reporter or project owner can delete this issue');
  await Comment.deleteMany({ issue: issue._id });
  await issue.deleteOne();
  res.status(204).end();
});
