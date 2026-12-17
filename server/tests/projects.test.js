const db = require('./setup');
const { app, request, registerUser, createProject, addMember, createIssue } = require('./helpers');
const Issue = require('../src/models/Issue');
const Comment = require('../src/models/Comment');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

describe('projects', () => {
  it('requires auth', async () => {
    expect((await request(app).get('/api/projects')).status).toBe(401);
  });

  it('creates a project owned by the caller, who is also a member', async () => {
    const u = await registerUser();
    const res = await request(app).post('/api/projects').set(u.auth).send({ name: '  Alpha  ', description: 'First' });
    expect(res.status).toBe(201);
    expect(res.body.project.name).toBe('Alpha');
    expect(res.body.project.owner).toBe(u.user._id);
    expect(res.body.project.members).toEqual([u.user._id]);
  });

  it('validates input', async () => {
    const u = await registerUser();
    const res = await request(app).post('/api/projects').set(u.auth).send({ name: '' });
    expect(res.status).toBe(400);
  });

  it('lists only projects the user belongs to', async () => {
    const a = await registerUser();
    const b = await registerUser();
    await createProject(a, { name: 'A-only' });
    await createProject(b, { name: 'B-only' });
    const res = await request(app).get('/api/projects').set(a.auth);
    expect(res.body.projects.map((p) => p.name)).toEqual(['A-only']);
  });

  it('returns members populated on GET /:id and blocks non-members', async () => {
    const owner = await registerUser();
    const outsider = await registerUser();
    const p = await createProject(owner);
    const ok = await request(app).get(`/api/projects/${p._id}`).set(owner.auth);
    expect(ok.status).toBe(200);
    expect(ok.body.project.members[0]).toMatchObject({ _id: owner.user._id, name: owner.user.name });
    expect((await request(app).get(`/api/projects/${p._id}`).set(outsider.auth)).status).toBe(403);
  });

  it('404 for a missing project and 400 for a malformed id', async () => {
    const u = await registerUser();
    expect((await request(app).get('/api/projects/64b7f0f0f0f0f0f0f0f0f0f0').set(u.auth)).status).toBe(404);
    expect((await request(app).get('/api/projects/not-an-id').set(u.auth)).status).toBe(400);
  });

  it('owner can add a member by email; duplicates and unknown emails are rejected', async () => {
    const owner = await registerUser();
    const member = await registerUser();
    const p = await createProject(owner);

    const ok = await addMember(owner, p._id, member);
    expect(ok.status).toBe(200);
    expect(ok.body.project.members.map((m) => m.email)).toContain(member.user.email);

    expect((await addMember(owner, p._id, member)).status).toBe(409);
    const ghost = await request(app).post(`/api/projects/${p._id}/members`).set(owner.auth).send({ email: 'ghost@example.com' });
    expect(ghost.status).toBe(404);
  });

  it('only the owner can add members, update or delete', async () => {
    const owner = await registerUser();
    const member = await registerUser();
    const third = await registerUser();
    const p = await createProject(owner);
    await addMember(owner, p._id, member);

    expect((await addMember(member, p._id, third)).status).toBe(403);
    expect((await request(app).patch(`/api/projects/${p._id}`).set(member.auth).send({ name: 'Hacked' })).status).toBe(403);
    expect((await request(app).delete(`/api/projects/${p._id}`).set(member.auth)).status).toBe(403);

    const upd = await request(app).patch(`/api/projects/${p._id}`).set(owner.auth).send({ name: 'Renamed' });
    expect(upd.status).toBe(200);
    expect(upd.body.project.name).toBe('Renamed');
  });

  it('deleting a project removes its issues and comments', async () => {
    const owner = await registerUser();
    const p = await createProject(owner);
    const issue = await createIssue(owner, p._id);
    await request(app).post(`/api/issues/${issue._id}/comments`).set(owner.auth).send({ body: 'hi' });

    const res = await request(app).delete(`/api/projects/${p._id}`).set(owner.auth);
    expect(res.status).toBe(204);
    expect(await Issue.countDocuments()).toBe(0);
    expect(await Comment.countDocuments()).toBe(0);
  });
});
