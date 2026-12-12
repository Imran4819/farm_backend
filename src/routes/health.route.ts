import { FastifyInstance } from "fastify";

export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get("/health", async (request, reply) => {
    return reply.status(200).send({
      success: true,
      message: "Server is healthy",
      timestamp: new Date().toISOString(),
    });
  });
}
