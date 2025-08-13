const request = require('supertest');
const app = require('../src/app');

describe('User Registration and Login', () => {
  let server;
  beforeAll((done) => {
    server = app.listen(4000, done);
  });
  afterAll((done) => {
    server.close(done);
  });

  it('should register a new organizer', async () => {
    const res = await request(server)
      .post('/register')
      .send({ email: 'org1@example.com', password: 'Password123', role: 'organizer' });
    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('Registered successfully');
  });

  it('should not register the same user twice', async () => {
    const res = await request(server)
      .post('/register')
      .send({ email: 'org1@example.com', password: 'Password123', role: 'organizer' });
    expect(res.statusCode).toBe(409);
  });

  it('should login with correct credentials', async () => {
    const res = await request(server)
      .post('/login')
      .send({ email: 'org1@example.com', password: 'Password123' });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('should not login with wrong password', async () => {
    const res = await request(server)
      .post('/login')
      .send({ email: 'org1@example.com', password: 'wrongpass' });
    expect(res.statusCode).toBe(401);
  });
});
