const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');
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

exports.update = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new AppError(404, 'Comment not found');
  if (String(comment.author) !== String(req.user._id)) throw new AppError(403, 'Only the author can edit this comment');
  comment.body = req.body.body;
  await comment.save();
  await comment.populate('author', 'name');
  res.json({ comment });
});

exports.remove = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new AppError(404, 'Comment not found');
  if (String(comment.author) !== String(req.user._id)) throw new AppError(403, 'Only the author can delete this comment');
  await comment.deleteOne();
  res.status(204).end();
});
