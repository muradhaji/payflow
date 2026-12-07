import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PayFlow API',
      version: '1.0.0',
      description: 'PayFlow backend API with TypeScript & Swagger',
    },
    // Relative: always calls the server this page is served from (local or Render).
    servers: [{ url: '/api' }],
    components: {
      securitySchemes: {
        // The login cookie, set by login and sign-up (spec 009). Bearer is
        // accepted until the web app has moved to the cookie.
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'payflow_session',
        },
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ cookieAuth: [] }, { bearerAuth: [] }],
  },
  apis: ['./src/routes/*.ts'],
};

const specs = swaggerJsdoc(options);

export function setupSwagger(app: Express) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
}
