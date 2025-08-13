const request = require('supertest');
const app = require('../src/app');

describe('Event Management', () => {
  let server, token, eventId;
  beforeAll((done) => {
    server = app.listen(4001, done);
  });
  afterAll((done) => {
    server.close(done);
  });

  it('register and login as organizer', async () => {
    await request(server)
      .post('/register')
      .send({ email: 'org2@example.com', password: 'Password123', role: 'organizer' });
    const res = await request(server)
      .post('/login')
      .send({ email: 'org2@example.com', password: 'Password123' });
    token = res.body.token;
    expect(token).toBeDefined();
  });

  it('should create an event', async () => {
    const res = await request(server)
      .post('/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Event 1', date: '2025-08-13', time: '10:00', description: 'Test event' });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('Event 1');
    eventId = res.body.id;
  });

  it('should update the event', async () => {
    const res = await request(server)
      .put(`/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Updated event' });
    expect(res.statusCode).toBe(200);
    expect(res.body.description).toBe('Updated event');
  });

  it('should get all events', async () => {
    const res = await request(server)
      .get('/events')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should delete the event', async () => {
    const res = await request(server)
      .delete(`/events/${eventId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Event deleted');
  });
});
