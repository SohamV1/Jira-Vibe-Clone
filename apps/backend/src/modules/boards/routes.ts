import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

export async function boardRoutes(app: FastifyInstance) {
  app.get('/api/projects/:projectId/board', async (request) => {
    const params = z.object({ projectId: z.string().uuid() }).parse(request.params);

    const { rows: issues } = await app.db.query(
      `SELECT id, issue_key, title, status, priority, issue_type
       FROM issues
       WHERE project_id = $1
       ORDER BY rank ASC, created_at DESC`,
      [params.projectId]
    );

    return {
      columns: [
        { key: 'todo', title: 'To Do', issues: issues.filter((issue) => issue.status === 'todo') },
        { key: 'in_progress', title: 'In Progress', issues: issues.filter((issue) => issue.status === 'in_progress') },
        { key: 'done', title: 'Done', issues: issues.filter((issue) => issue.status === 'done') }
      ]
    };
  });
}
