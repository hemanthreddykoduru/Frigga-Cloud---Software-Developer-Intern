const Project = require('../models/Project');
const AppError = require('../utils/AppError');

const sameId = (a, b) => String(a?._id ?? a) === String(b?._id ?? b);

// Load a project and make sure the user belongs to it (404 if missing, 403 if not a member).
async function getProjectForMember(projectId, user) {
  const project = await Project.findById(projectId);
  if (!project) throw new AppError(404, 'Project not found');
  if (!project.members.some((m) => sameId(m, user._id))) {
    throw new AppError(403, 'You are not a member of this project');
  }
  return project;
}

function assertOwner(project, user) {
  if (!sameId(project.owner, user._id)) throw new AppError(403, 'Only the project owner can do this');
}

function isMember(project, userId) {
  return project.members.some((m) => sameId(m, userId));
}

module.exports = { getProjectForMember, assertOwner, isMember, sameId };
