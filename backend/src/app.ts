import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth';
import leadRoutes from './routes/leads';
import userRoutes from './routes/users';
import dashboardRoutes from './routes/dashboard';
import followupRoutes from './routes/followups';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/followups', followupRoutes);

// basic health
app.get('/', (req, res) => res.json({ ok: true }));

// Connect DB
const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/servicehive';
if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(MONGO)
    .then(() => console.log('Mongo connected'))
    .catch((err) => console.error('Mongo connection error', err));
}

// Swagger UI
try {
  const spec = YAML.load(__dirname + '/../openapi.yaml');
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
} catch (err) {
  console.warn('Swagger docs not available', err);
}

// centralized error handler (should be last)
app.use(errorHandler);

export default app;
