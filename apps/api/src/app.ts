import express from 'express';
import authRoutes from './routes/auth.routes';
import installmentRoutes from './routes/installment.routes';
import labelRoutes from './routes/label.routes';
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
// Two proxies stand in front of the API: Vercel's rewrite (spec 009) and
// Render's own. X-Forwarded-For then reads "visitor, vercel", and trusting
// both hops makes req.ip the visitor. A caller who skips Vercel can fake
// that address, so failed logins are also counted per username
// (rateLimit.middleware.ts).
app.set('trust proxy', 2);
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
app.use('/api/labels', labelRoutes);

app.use(errorHandler);

export default app;
