import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';
import { pool } from '../db/pool.js';

export default fp(async (fastify: FastifyInstance) => {
  fastify.decorate('db', pool);

  fastify.addHook('onClose', async () => {
    await pool.end();
  });
});
