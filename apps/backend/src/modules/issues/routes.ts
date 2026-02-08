import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

const CreateIssueSchema = z.object({
  projectId: z.string().uuid(),
  issueType: z.enum(['epic', 'story', 'task', 'bug', 'subtask']),
  title: z.string().min(2),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'done']).default('todo'),
  priority: z.enum(['lowest', 'low', 'medium', 'high', 'highest']).default('medium'),
  assigneeUserId: z.string().uuid().optional(),
  sprintId: z.string().uuid().optional(),
  storyPoints: z.number().int().min(0).max(100).optional()
});

const MoveIssueSchema = z.object({
  status: z.enum(['todo', 'in_progress', 'done'])
});

export async function issueRoutes(app: FastifyInstance) {
  app.get('/api/projects/:projectId/issues', async (request) => {
    const params = z.object({ projectId: z.string().uuid() }).parse(request.params);
    const { rows } = await app.db.query(
      `SELECT id, issue_key, project_id, issue_type, title, description, status, priority,
              assignee_user_id, sprint_id, story_points, rank, created_at, updated_at
       FROM issues
       WHERE project_id = $1
       ORDER BY rank ASC, created_at DESC`,
      [params.projectId]
    );

    return rows;
  });

  app.post('/api/issues', async (request, reply) => {
    const body = CreateIssueSchema.parse(request.body);

    const keyQuery = await app.db.query<{ key: string }>('SELECT key FROM projects WHERE id = $1', [body.projectId]);
    if (!keyQuery.rowCount) {
      return reply.notFound('Project not found');
    }

    const issueNumberQuery = await app.db.query<{ next_number: number }>(
      'SELECT COALESCE(MAX(issue_number), 0) + 1 AS next_number FROM issues WHERE project_id = $1',
      [body.projectId]
    );

    const nextNumber = issueNumberQuery.rows[0].next_number;
    const issueKey = `${keyQuery.rows[0].key}-${nextNumber}`;

    const { rows } = await app.db.query(
      `INSERT INTO issues(issue_key, issue_number, project_id, issue_type, title, description, status, priority,
                          assignee_user_id, sprint_id, story_points)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, issue_key, project_id, issue_type, title, description, status, priority,
                 assignee_user_id, sprint_id, story_points, rank, created_at, updated_at`,
      [
        issueKey,
        nextNumber,
        body.projectId,
        body.issueType,
        body.title,
        body.description ?? null,
        body.status,
        body.priority,
        body.assigneeUserId ?? null,
        body.sprintId ?? null,
        body.storyPoints ?? null
      ]
    );

    return reply.code(201).send(rows[0]);
  });

  app.patch('/api/issues/:issueId/move', async (request) => {
    const params = z.object({ issueId: z.string().uuid() }).parse(request.params);
    const body = MoveIssueSchema.parse(request.body);

    const { rows } = await app.db.query(
      `UPDATE issues
       SET status = $2,
           updated_at = now()
       WHERE id = $1
       RETURNING id, issue_key, status, updated_at`,
      [params.issueId, body.status]
    );

    return rows[0];
  });
}
