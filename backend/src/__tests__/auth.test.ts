import request from 'supertest';
import app from '../app';
import { connectInMemory, disconnectInMemory } from './setup';

describe('Auth', () => {
  beforeAll(async () => await connectInMemory());
  afterAll(async () => await disconnectInMemory());

  it('registers and logs in a user', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    const reg = await request(app).post('/api/auth/register').send({ email, password, name: 'Tester' });
    expect(reg.status).toBe(201);

    const login = await request(app).post('/api/auth/login').send({ email, password });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();
  });
});
