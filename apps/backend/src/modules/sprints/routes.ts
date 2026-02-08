import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

const CreateSprintSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(2),
  goal: z.string().optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional()
});

export async function sprintRoutes(app: FastifyInstance) {
  app.get('/api/projects/:projectId/sprints', async (request) => {
    const params = z.object({ projectId: z.string().uuid() }).parse(request.params);
    const { rows } = await app.db.query(
      `SELECT id, project_id, name, goal, status, starts_at, ends_at, created_at
       FROM sprints
       WHERE project_id = $1
       ORDER BY created_at DESC`,
      [params.projectId]
    );
    return rows;
  });

  app.post('/api/sprints', async (request, reply) => {
    const body = CreateSprintSchema.parse(request.body);
    const { rows } = await app.db.query(
      `INSERT INTO sprints(project_id, name, goal, starts_at, ends_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, project_id, name, goal, status, starts_at, ends_at, created_at`,
      [body.projectId, body.name, body.goal ?? null, body.startsAt ?? null, body.endsAt ?? null]
    );
    return reply.code(201).send(rows[0]);
  });
}
