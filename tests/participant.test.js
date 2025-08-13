const request = require('supertest');
const app = require('../src/app');

describe('Participant Management', () => {
  let server, orgToken, attendeeToken, eventId;
  beforeAll((done) => {
    server = app.listen(4002, done);
  });
  afterAll((done) => {
    server.close(done);
  });

  it('register and login as organizer', async () => {
    await request(server)
      .post('/register')
      .send({ email: 'org3@example.com', password: 'Password123', role: 'organizer' });
    const res = await request(server)
      .post('/login')
      .send({ email: 'org3@example.com', password: 'Password123' });
    orgToken = res.body.token;
    expect(orgToken).toBeDefined();
  });

  it('register and login as attendee', async () => {
    await request(server)
      .post('/register')
      .send({ email: 'attendee1@example.com', password: 'Password123', role: 'attendee' });
    const res = await request(server)
      .post('/login')
      .send({ email: 'attendee1@example.com', password: 'Password123' });
    attendeeToken = res.body.token;
    expect(attendeeToken).toBeDefined();
  });

  it('organizer creates an event', async () => {
    const res = await request(server)
      .post('/events')
      .set('Authorization', `Bearer ${orgToken}`)
      .send({ title: 'Event 2', date: '2025-08-13', time: '12:00', description: 'Participant event' });
    expect(res.statusCode).toBe(201);
    eventId = res.body.id;
  });

  it('attendee registers for event', async () => {
    const res = await request(server)
      .post(`/events/${eventId}/register`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Registered for event');
  });

  it('attendee cannot register twice', async () => {
    const res = await request(server)
      .post(`/events/${eventId}/register`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(res.statusCode).toBe(409);
  });
});
