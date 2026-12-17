const db = require('./setup');
const { app, request, registerUser } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

describe('auth', () => {
  it('registers a user and never returns the password hash', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Ada', email: 'ADA@Example.com', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ _id: expect.any(String), name: 'Ada', email: 'ada@example.com' });
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|password123/);
  });

  it('rejects a duplicate email with 409', async () => {
    await registerUser({ email: 'dup@example.com' });
    const res = await request(app).post('/api/auth/register').send({ name: 'X', email: 'dup@example.com', password: 'password123' });
    expect(res.status).toBe(409);
  });

  it('returns 400 with field details for invalid input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Validation failed');
    expect(res.body.error.details.map((d) => d.path).sort()).toEqual(['email', 'name', 'password']);
  });

  it('logs in with correct credentials', async () => {
    await registerUser({ email: 'a@example.com', password: 'password123' });
    const res = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('gives the same 401 for wrong password and unknown email', async () => {
    await registerUser({ email: 'a@example.com' });
    const wrong = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'wrongpass1' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'ghost@example.com', password: 'password123' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });

  it('GET /me needs a valid token', async () => {
    const u = await registerUser();
    const ok = await request(app).get('/api/auth/me').set(u.auth);
    expect(ok.status).toBe(200);
    expect(ok.body.user.email).toBe(u.user.email);

    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer garbage')).status).toBe(401);
  });
});
