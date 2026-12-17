const db = require('./setup');
const { app, request, registerUser, createProject, addMember, createIssue } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

async function setup() {
  const owner = await registerUser();
  const member = await registerUser();
  const outsider = await registerUser();
  const project = await createProject(owner);
  await addMember(owner, project._id, member);
  return { owner, member, outsider, project };
}

describe('issues: create & read', () => {
  it('creates an issue with defaults and populated reporter', async () => {
    const { owner, project } = await setup();
    const res = await request(app).post(`/api/projects/${project._id}/issues`).set(owner.auth).send({ title: 'Crash on save' });
    expect(res.status).toBe(201);
    expect(res.body.issue).toMatchObject({ title: 'Crash on save', status: 'open', severity: 'medium', assignee: null });
    expect(res.body.issue.reporter.name).toBe(owner.user.name);
  });

  it('validates title and severity', async () => {
    const { owner, project } = await setup();
    const url = `/api/projects/${project._id}/issues`;
    expect((await request(app).post(url).set(owner.auth).send({ title: '' })).status).toBe(400);
    const bad = await request(app).post(url).set(owner.auth).send({ title: 'x', severity: 'catastrophic' });
    expect(bad.status).toBe(400);
    expect(bad.body.error.details[0].path).toBe('severity');
  });

  it('accepts a member as assignee and rejects a non-member', async () => {
    const { owner, member, outsider, project } = await setup();
    const url = `/api/projects/${project._id}/issues`;
    const ok = await request(app).post(url).set(owner.auth).send({ title: 'A', assignee: member.user._id });
    expect(ok.status).toBe(201);
    expect(ok.body.issue.assignee.name).toBe(member.user.name);

    const bad = await request(app).post(url).set(owner.auth).send({ title: 'B', assignee: outsider.user._id });
    expect(bad.status).toBe(400);
    expect(bad.body.error.message).toMatch(/member/);
  });

  it('blocks non-members from every issue route', async () => {
    const { owner, outsider, project } = await setup();
    const issue = await createIssue(owner, project._id);
    const url = `/api/projects/${project._id}/issues`;
    expect((await request(app).get(url).set(outsider.auth)).status).toBe(403);
    expect((await request(app).post(url).set(outsider.auth).send({ title: 'x' })).status).toBe(403);
    expect((await request(app).get(`/api/issues/${issue._id}`).set(outsider.auth)).status).toBe(403);
    expect((await request(app).patch(`/api/issues/${issue._id}`).set(outsider.auth).send({ title: 'x' })).status).toBe(403);
    expect((await request(app).patch(`/api/issues/${issue._id}/status`).set(outsider.auth).send({ status: 'in_progress' })).status).toBe(403);
    expect((await request(app).delete(`/api/issues/${issue._id}`).set(outsider.auth)).status).toBe(403);
  });

  it('returns 404 for an unknown issue', async () => {
    const { owner } = await setup();
    expect((await request(app).get('/api/issues/64b7f0f0f0f0f0f0f0f0f0f0').set(owner.auth)).status).toBe(404);
  });
});

describe('issues: filters', () => {
  it('filters by status, severity, assignee and text', async () => {
    const { owner, member, project } = await setup();
    const a = await createIssue(owner, project._id, { title: 'Payment fails', severity: 'critical', assignee: member.user._id });
    await createIssue(owner, project._id, { title: 'Typo in footer', severity: 'low', description: 'cosmetic' });
    await request(app).patch(`/api/issues/${a._id}/status`).set(owner.auth).send({ status: 'in_progress' });
    const url = `/api/projects/${project._id}/issues`;
    const titles = async (qs) => (await request(app).get(`${url}?${qs}`).set(owner.auth)).body.issues.map((i) => i.title);

    expect(await titles('')).toHaveLength(2);
    expect(await titles('severity=critical')).toEqual(['Payment fails']);
    expect(await titles('status=in_progress')).toEqual(['Payment fails']);
    expect(await titles('status=open')).toEqual(['Typo in footer']);
    expect(await titles(`assignee=${member.user._id}`)).toEqual(['Payment fails']);
    expect(await titles('q=PAYMENT')).toEqual(['Payment fails']);
    expect(await titles('q=cosmetic')).toEqual(['Typo in footer']);
  });

  it('treats the search text literally (no regex injection)', async () => {
    const { owner, project } = await setup();
    await createIssue(owner, project._id, { title: 'Plain title' });
    const res = await request(app).get(`/api/projects/${project._id}/issues?q=${encodeURIComponent('.*')}`).set(owner.auth);
    expect(res.status).toBe(200);
    expect(res.body.issues).toHaveLength(0);
  });

  it('rejects invalid filter values', async () => {
    const { owner, project } = await setup();
    const res = await request(app).get(`/api/projects/${project._id}/issues?status=bogus`).set(owner.auth);
    expect(res.status).toBe(400);
  });

  it('only returns issues of the requested project', async () => {
    const { owner, project } = await setup();
    const other = await createProject(owner, { name: 'Other' });
    await createIssue(owner, project._id, { title: 'In alpha' });
    await createIssue(owner, other._id, { title: 'In other' });
    const res = await request(app).get(`/api/projects/${project._id}/issues`).set(owner.auth);
    expect(res.body.issues.map((i) => i.title)).toEqual(['In alpha']);
  });
});

describe('issues: update & status workflow', () => {
  it('updates fields and can unassign with null', async () => {
    const { owner, member, project } = await setup();
    const issue = await createIssue(owner, project._id, { assignee: member.user._id });
    const res = await request(app).patch(`/api/issues/${issue._id}`).set(owner.auth).send({ title: 'Renamed', severity: 'high', assignee: null });
    expect(res.status).toBe(200);
    expect(res.body.issue).toMatchObject({ title: 'Renamed', severity: 'high', assignee: null });
  });

  it('rejects an empty update body', async () => {
    const { owner, project } = await setup();
    const issue = await createIssue(owner, project._id);
    expect((await request(app).patch(`/api/issues/${issue._id}`).set(owner.auth).send({})).status).toBe(400);
  });

  it('walks the happy path open -> in_progress -> in_review -> done -> open', async () => {
    const { owner, project } = await setup();
    const issue = await createIssue(owner, project._id);
    for (const status of ['in_progress', 'in_review', 'done', 'open']) {
      const res = await request(app).patch(`/api/issues/${issue._id}/status`).set(owner.auth).send({ status });
      expect(res.status).toBe(200);
      expect(res.body.issue.status).toBe(status);
    }
  });

  it('returns 409 with allowed moves for an invalid transition and leaves the issue unchanged', async () => {
    const { owner, project } = await setup();
    const issue = await createIssue(owner, project._id);
    const res = await request(app).patch(`/api/issues/${issue._id}/status`).set(owner.auth).send({ status: 'done' });
    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('Cannot move issue from open to done');
    expect(res.body.error.details.allowed).toEqual(['in_progress']);
    const after = await request(app).get(`/api/issues/${issue._id}`).set(owner.auth);
    expect(after.body.issue.status).toBe('open');
  });

  it('returns 409 when the status is unchanged and 400 for an unknown status', async () => {
    const { owner, project } = await setup();
    const issue = await createIssue(owner, project._id);
    expect((await request(app).patch(`/api/issues/${issue._id}/status`).set(owner.auth).send({ status: 'open' })).status).toBe(409);
    expect((await request(app).patch(`/api/issues/${issue._id}/status`).set(owner.auth).send({ status: 'wat' })).status).toBe(400);
  });
});

describe('issues: delete', () => {
  it('lets the reporter and the project owner delete; other members cannot', async () => {
    const { owner, member, project } = await setup();
    const third = await registerUser();
    await addMember(owner, project._id, third);

    const byMember = await createIssue(member, project._id, { title: 'mine' });
    expect((await request(app).delete(`/api/issues/${byMember._id}`).set(third.auth)).status).toBe(403);
    expect((await request(app).delete(`/api/issues/${byMember._id}`).set(member.auth)).status).toBe(204);

    const another = await createIssue(member, project._id, { title: 'by owner delete' });
    expect((await request(app).delete(`/api/issues/${another._id}`).set(owner.auth)).status).toBe(204);
    expect((await request(app).get(`/api/issues/${another._id}`).set(owner.auth)).status).toBe(404);
  });
});
