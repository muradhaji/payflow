import { Request, Response, NextFunction } from 'express';

// A shared schema from @payflow/schemas. Typed by shape, so the API does not
// need zod as its own dependency.
interface BodySchema {
  safeParse(input: unknown):
    | { success: true }
    | {
        success: false;
        error: { issues: { message: string; path: PropertyKey[] }[] };
      };
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Checks req.body against a schema and answers its first issue as
// { message: CODE }, plus { index } when the issue is inside a list (e.g. the
// second monthly payment). Like the old validators, a body that is not an
// object is read as an empty one, so each field reports itself as missing.
export const validate =
  (schema: BodySchema) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(isPlainObject(req.body) ? req.body : {});

    if (!result.success) {
      const { message, path } = result.error.issues[0];
      const index = path.find((key) => typeof key === 'number');

      res
        .status(400)
        .json(index === undefined ? { message } : { message, index });
      return;
    }

    next();
  };
