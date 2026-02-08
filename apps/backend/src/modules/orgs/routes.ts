import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

const CreateOrgSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2)
});

export async function orgRoutes(app: FastifyInstance) {
  app.get('/api/orgs', async () => {
    const { rows } = await app.db.query('SELECT id, name, slug, created_at FROM organizations ORDER BY created_at DESC');
    return rows;
  });

  app.post('/api/orgs', async (request, reply) => {
    const body = CreateOrgSchema.parse(request.body);
    const { rows } = await app.db.query(
      'INSERT INTO organizations(name, slug) VALUES ($1, $2) RETURNING id, name, slug, created_at',
      [body.name, body.slug]
    );
    return reply.code(201).send(rows[0]);
  });
}
