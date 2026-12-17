const Issue = require('../models/Issue');
const AppError = require('../utils/AppError');
const { getProjectForMember, isMember } = require('./projectService');

// Allowed status moves: forward one step, back one step, or reopen from done.
const TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['in_review', 'open'],
  in_review: ['done', 'in_progress'],
  done: ['open'],
};

function canTransition(from, to) {
  return (TRANSITIONS[from] || []).includes(to);
}

function assertTransition(from, to) {
  if (from === to) throw new AppError(409, `Issue is already ${from}`);
  if (!canTransition(from, to)) {
    throw new AppError(409, `Cannot move issue from ${from} to ${to}`, { allowed: TRANSITIONS[from] });
  }
}

// Load an issue and verify the user belongs to its project.
async function loadIssueForMember(issueId, user) {
  const issue = await Issue.findById(issueId);
  if (!issue) throw new AppError(404, 'Issue not found');
  const project = await getProjectForMember(issue.project, user);
  return { issue, project };
}

function assertAssigneeIsMember(project, assigneeId) {
  if (assigneeId && !isMember(project, assigneeId)) {
    throw new AppError(400, 'Assignee must be a project member');
  }
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Turn validated query params into a Mongo filter for one project.
function buildIssueFilter(projectId, { status, severity, assignee, q }) {
  const filter = { project: projectId };
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (assignee) filter.assignee = assignee;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }
  return filter;
}

const POPULATE = [
  { path: 'assignee', select: 'name' },
  { path: 'reporter', select: 'name' },
];

module.exports = {
  TRANSITIONS,
  canTransition,
  assertTransition,
  loadIssueForMember,
  assertAssigneeIsMember,
  buildIssueFilter,
  POPULATE,
};
