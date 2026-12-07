import express from 'express';
import authRoutes from './routes/auth.routes';
import installmentRoutes from './routes/installment.routes';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { corsOptions } from './config/cors';
import { setupSwagger } from './swagger';
import { errorHandler } from './middleware/error.middleware';
import { checkOrigin } from './middleware/origin.middleware';

// Builds the Express app without connecting to the database or opening a
// port, so tests can send requests to it directly (index.ts starts it).
const app = express();
// Render puts one proxy in front of the API; without this, every user
// would share the proxy's IP address and one rate limit.
app.set('trust proxy', 1);
// Standard security headers; also removes X-Powered-By.
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
// API answers are per user: never stored by the browser or by Vercel's
// cache in front of the API (spec 009).
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  next();
});
app.use('/api', checkOrigin);
// Express 5 leaves req.body undefined when there is no JSON body; the
// validators expect an object (as in Express 4), so they can answer 400.
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

setupSwagger(app);

app.get('/', (req, res) => {
  res.send('PayFlow API is running!');
});
app.use('/api/auth', authRoutes);
app.use('/api/installments', installmentRoutes);

app.use(errorHandler);

export default app;
