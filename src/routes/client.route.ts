import { FastifyInstance } from "fastify";
import clientController from "../controllers/client.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { roleMiddleware } from "../middlewares/role.middleware";

export default async function clientRoutes(fastify: FastifyInstance) {
  fastify.get("/clients", clientController.getAllClients);

  fastify.register(async (authRoute) => {
    authRoute.addHook("preHandler", authMiddleware);
    authRoute.addHook("preHandler", roleMiddleware(["admin", "businessowner"]));

    authRoute.post("/clients", clientController.createClient);
    authRoute.get("/clients/:id", clientController.getClientById);
    authRoute.put("/clients/:id", clientController.updateClient);
    authRoute.delete("/clients/:id", clientController.deleteClient);
  });
}
