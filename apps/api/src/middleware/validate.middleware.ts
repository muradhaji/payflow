import { Request, Response, NextFunction } from 'express';

// A shared schema from @payflow/schemas. Typed by shape, so the API does not
// need zod as its own dependency.
interface BodySchema {
  safeParse(
    input: unknown
  ):
    | { success: true }
    | { success: false; error: { issues: { message: string }[] } };
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Checks req.body against a schema and answers its first issue as
// { message: CODE }. Like the old validators, a body that is not an object
// is read as an empty one, so each field reports itself as missing.
export const validate =
  (schema: BodySchema) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(isPlainObject(req.body) ? req.body : {});

    if (!result.success) {
      res.status(400).json({ message: result.error.issues[0].message });
      return;
    }

    next();
  };
