const db = require('./setup');
const { app, request, registerUser, createProject, addMember, createIssue } = require('./helpers');
const Comment = require('../src/models/Comment');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

async function setup() {
  const owner = await registerUser();
  const member = await registerUser();
  const outsider = await registerUser();
  const project = await createProject(owner);
  await addMember(owner, project._id, member);
  const issue = await createIssue(owner, project._id);
  return { owner, member, outsider, project, issue };
}

describe('comments', () => {
  it('creates a comment with the author populated', async () => {
    const { member, issue } = await setup();
    const res = await request(app).post(`/api/issues/${issue._id}/comments`).set(member.auth).send({ body: '  Reproduced on staging  ' });
    expect(res.status).toBe(201);
    expect(res.body.comment.body).toBe('Reproduced on staging');
    expect(res.body.comment.author).toMatchObject({ name: member.user.name });
  });

  it('lists comments oldest first', async () => {
    const { owner, member, issue } = await setup();
    const url = `/api/issues/${issue._id}/comments`;
    await request(app).post(url).set(owner.auth).send({ body: 'first' });
    await request(app).post(url).set(member.auth).send({ body: 'second' });
    const res = await request(app).get(url).set(owner.auth);
    expect(res.status).toBe(200);
    expect(res.body.comments.map((c) => c.body)).toEqual(['first', 'second']);
  });

  it('rejects empty and oversized bodies', async () => {
    const { owner, issue } = await setup();
    const url = `/api/issues/${issue._id}/comments`;
    expect((await request(app).post(url).set(owner.auth).send({ body: '   ' })).status).toBe(400);
    expect((await request(app).post(url).set(owner.auth).send({ body: 'x'.repeat(2001) })).status).toBe(400);
  });

  it('blocks non-members from reading and writing', async () => {
    const { outsider, issue } = await setup();
    const url = `/api/issues/${issue._id}/comments`;
    expect((await request(app).get(url).set(outsider.auth)).status).toBe(403);
    expect((await request(app).post(url).set(outsider.auth).send({ body: 'hi' })).status).toBe(403);
  });

  it('deleting an issue removes its comments', async () => {
    const { owner, issue } = await setup();
    await request(app).post(`/api/issues/${issue._id}/comments`).set(owner.auth).send({ body: 'hi' });
    await request(app).delete(`/api/issues/${issue._id}`).set(owner.auth);
    expect(await Comment.countDocuments()).toBe(0);
  });
});
