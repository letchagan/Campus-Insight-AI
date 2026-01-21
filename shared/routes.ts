import { z } from 'zod';
import { insertAnswerScriptSchema, answerScripts, evaluationReports } from './schema';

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
};

export const api = {
  answers: {
    create: {
      method: 'POST' as const,
      path: '/api/answers',
      input: insertAnswerScriptSchema,
      responses: {
        201: z.custom<typeof answerScripts.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    createBulk: {
      method: 'POST' as const,
      path: '/api/answers/bulk',
      input: z.array(insertAnswerScriptSchema),
      responses: {
        201: z.array(z.custom<typeof answerScripts.$inferSelect>()),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/answers',
      input: z.object({
        subject: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof answerScripts.$inferSelect>()),
      },
    },
  },
  reports: {
    list: {
      method: 'GET' as const,
      path: '/api/reports',
      responses: {
        200: z.array(z.custom<typeof evaluationReports.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/reports/:id',
      responses: {
        200: z.custom<typeof evaluationReports.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/reports/generate',
      input: z.object({
        subject: z.string(),
      }),
      responses: {
        201: z.custom<typeof evaluationReports.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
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
