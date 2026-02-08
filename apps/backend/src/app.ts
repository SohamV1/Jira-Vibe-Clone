import Fastify from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import dbPlugin from './plugins/db.js';
import { orgRoutes } from './modules/orgs/routes.js';
import { projectRoutes } from './modules/projects/routes.js';
import { sprintRoutes } from './modules/sprints/routes.js';
import { issueRoutes } from './modules/issues/routes.js';
import { boardRoutes } from './modules/boards/routes.js';

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });
  await app.register(sensible);
  await app.register(dbPlugin);

  app.get('/health', async () => ({ ok: true }));

  await app.register(orgRoutes);
  await app.register(projectRoutes);
  await app.register(sprintRoutes);
  await app.register(issueRoutes);
  await app.register(boardRoutes);

  return app;
}
