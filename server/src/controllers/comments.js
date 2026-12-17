const Comment = require('../models/Comment');
const asyncHandler = require('../utils/asyncHandler');
const { loadIssueForMember } = require('../services/issueService');

exports.list = asyncHandler(async (req, res) => {
  const { issue } = await loadIssueForMember(req.params.issueId, req.user);
  const comments = await Comment.find({ issue: issue._id }).sort({ createdAt: 1 }).populate('author', 'name');
  res.json({ comments });
});

exports.create = asyncHandler(async (req, res) => {
  const { issue } = await loadIssueForMember(req.params.issueId, req.user);
  const comment = await Comment.create({ issue: issue._id, author: req.user._id, body: req.body.body });
  await comment.populate('author', 'name');
  res.status(201).json({ comment });
});
