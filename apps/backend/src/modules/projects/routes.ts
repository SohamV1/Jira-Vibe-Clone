import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

const CreateProjectSchema = z.object({
  organizationId: z.string().uuid(),
  key: z.string().min(2).max(10).transform((v) => v.toUpperCase()),
  name: z.string().min(2),
  description: z.string().optional()
});

export async function projectRoutes(app: FastifyInstance) {
  app.get('/api/projects', async () => {
    const { rows } = await app.db.query(
      `SELECT p.id, p.organization_id, p.key, p.name, p.description, p.created_at,
              o.name AS organization_name
       FROM projects p
       JOIN organizations o ON o.id = p.organization_id
       ORDER BY p.created_at DESC`
    );
    return rows;
  });

  app.post('/api/projects', async (request, reply) => {
    const body = CreateProjectSchema.parse(request.body);
    const { rows } = await app.db.query(
      `INSERT INTO projects(organization_id, key, name, description)
       VALUES ($1, $2, $3, $4)
       RETURNING id, organization_id, key, name, description, created_at`,
      [body.organizationId, body.key, body.name, body.description ?? null]
    );
    return reply.code(201).send(rows[0]);
  });
}
