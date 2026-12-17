const request = require('supertest');
const app = require('../src/app');

let n = 0;

async function registerUser(overrides = {}) {
  n += 1;
  const body = { name: `User ${n}`, email: `user${n}@example.com`, password: 'password123', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  return { token: res.body.token, user: res.body.user, auth: { Authorization: `Bearer ${res.body.token}` } };
}

async function createProject(u, body = { name: 'Alpha' }) {
  const res = await request(app).post('/api/projects').set(u.auth).send(body);
  return res.body.project;
}

async function addMember(owner, projectId, member) {
  return request(app).post(`/api/projects/${projectId}/members`).set(owner.auth).send({ email: member.user.email });
}

async function createIssue(u, projectId, body = {}) {
  const res = await request(app)
    .post(`/api/projects/${projectId}/issues`)
    .set(u.auth)
    .send({ title: 'Login button broken', ...body });
  return res.body.issue;
}

module.exports = { app, request, registerUser, createProject, addMember, createIssue };
