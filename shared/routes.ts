import { z } from 'zod';
import { 
  insertUserSchema, 
  insertBusinessSchema, 
  insertSurveySchema, 
  insertResponseSchema,
  users,
  businesses,
  surveys,
  responses
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// Response models omitting sensitive fields
const userResponseSchema = z.custom<Omit<typeof users.$inferSelect, "password">>();

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: z.object({
        email: z.string().email(),
        password: z.string().min(6)
      }),
      responses: {
        200: userResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/register' as const,
      input: z.object({
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(['admin', 'owner']).default('owner')
      }),
      responses: {
        201: userResponseSchema,
        400: errorSchemas.validation,
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/me' as const,
      responses: {
        200: userResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
  },
  businesses: {
    list: {
      method: 'GET' as const,
      path: '/api/businesses' as const,
      responses: {
        200: z.array(z.custom<typeof businesses.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/businesses/:id' as const,
      responses: {
        200: z.custom<typeof businesses.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/businesses' as const,
      input: insertBusinessSchema.omit({ ownerId: true }), // ownerId inferred from session
      responses: {
        201: z.custom<typeof businesses.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/businesses/:id' as const,
      input: insertBusinessSchema.partial(),
      responses: {
        200: z.custom<typeof businesses.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  surveys: {
    listByBusiness: {
      method: 'GET' as const,
      path: '/api/businesses/:businessId/surveys' as const,
      responses: {
        200: z.array(z.custom<typeof surveys.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/surveys/:id' as const,
      responses: {
        200: z.custom<typeof surveys.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/businesses/:businessId/surveys' as const,
      input: insertSurveySchema.omit({ businessId: true }),
      responses: {
        201: z.custom<typeof surveys.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/surveys/:id' as const,
      input: insertSurveySchema.partial(),
      responses: {
        200: z.custom<typeof surveys.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  responses: {
    listByBusiness: {
      method: 'GET' as const,
      path: '/api/businesses/:businessId/responses' as const,
      responses: {
        200: z.array(z.custom<typeof responses.$inferSelect>()),
      },
    },
    submit: { // Public endpoint for customers
      method: 'POST' as const,
      path: '/api/businesses/:businessId/feedback' as const,
      input: z.object({
        ratings: z.record(z.number().min(1).max(5)),
        feedback: z.string().optional()
      }),
      responses: {
        201: z.custom<typeof responses.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
  analytics: {
    getStats: {
      method: 'GET' as const,
      path: '/api/businesses/:businessId/stats' as const,
      responses: {
        200: z.object({
          totalReviews: z.number(),
          averageRating: z.number(),
          recentResponses: z.array(z.custom<typeof responses.$inferSelect>())
        }),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
