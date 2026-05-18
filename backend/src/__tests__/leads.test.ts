import request from 'supertest';
import app from '../app';
import { connectInMemory, disconnectInMemory } from './setup';

describe('Leads', () => {
  beforeAll(async () => await connectInMemory());
  afterAll(async () => await disconnectInMemory());

  it('creates a lead when authenticated', async () => {
    const email = 'leaduser@example.com';
    const password = 'password123';
    await request(app).post('/api/auth/register').send({ email, password });
    const login = await request(app).post('/api/auth/login').send({ email, password });
    const token = login.body.token;

    const leadRes = await request(app)
      .post('/api/leads')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Acme', email: 'acme@example.com', source: 'Website' });

    expect(leadRes.status).toBe(201);
    expect(leadRes.body).toHaveProperty('_id');

    const list = await request(app).get('/api/leads').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    // API returns { data: Lead[], meta: { ... } }
    expect(list.body).toHaveProperty('data');
    expect(Array.isArray(list.body.data)).toBe(true);
    expect(list.body.data.length).toBeGreaterThanOrEqual(1);
    expect(list.body).toHaveProperty('meta');
  });
});
