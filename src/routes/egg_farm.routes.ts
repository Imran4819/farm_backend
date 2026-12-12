import { FastifyInstance } from "fastify";
import eggFarmController from "../controllers/egg_farm.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { roleMiddleware } from "../middlewares/role.middleware";

export default async function eggFarmRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/client/:client_id/dashboard",
    { preHandler: [authMiddleware, roleMiddleware(["admin", "businessowner"])] },
    eggFarmController.getDashboard
  );

  fastify.get(
    "/client/:client_id/sheds",
    { preHandler: [authMiddleware] },
    eggFarmController.getAllSheds
  );
  fastify.post(
    "/client/:client_id/sheds",
    {
      preHandler: [
        authMiddleware,
        roleMiddleware(["admin", "businessowner", "worker"]),
      ],
    },
    eggFarmController.createShed
  );
  fastify.put(
    "/client/:client_id/sheds/:id/status",
    { preHandler: [authMiddleware] },
    eggFarmController.updateBirdStatus
  );
  fastify.put(
    "/client/:client_id/sheds/:id/assign-worker",
    {
      preHandler: [
        authMiddleware,
        roleMiddleware(["admin", "businessowner", "worker"]),
      ],
    },
    eggFarmController.assignWorkerToShed
  );

  fastify.get(
    "/client/:client_id/production",
    { preHandler: [authMiddleware] },
    eggFarmController.getAllProductionLogs
  );
  fastify.post(
    "/client/:client_id/production",
    { preHandler: [authMiddleware] },
    eggFarmController.createProductionLog
  );

  fastify.get(
    "/client/:client_id/inventory",
    { preHandler: [authMiddleware] },
    eggFarmController.getAllInventory
  );
  fastify.post(
    "/client/:client_id/inventory/:id/replenish",
    { preHandler: [authMiddleware] },
    eggFarmController.replenishInventoryItem
  );

  fastify.get(
    "/client/:client_id/sales",
    { preHandler: [authMiddleware] },
    eggFarmController.getAllSales
  );
  fastify.post(
    "/client/:client_id/sales",
    { preHandler: [authMiddleware] },
    eggFarmController.createSaleRecord
  );

  fastify.get(
    "/client/:client_id/alerts",
    {
      preHandler: [
        authMiddleware,
        roleMiddleware(["admin", "businessowner", "worker"]),
      ],
    },
    eggFarmController.getAllAlerts
  );
  fastify.put(
    "/client/:client_id/alerts/:id/read",
    {
      preHandler: [
        authMiddleware,
        roleMiddleware(["admin", "businessowner", "worker"]),
      ],
    },
    eggFarmController.markAlertAsRead
  );
  fastify.post(
    "/client/:client_id/alerts/read-all",
    {
      preHandler: [
        authMiddleware,
        roleMiddleware(["admin", "businessowner", "worker"]),
      ],
    },
    eggFarmController.markAllAlertsAsRead
  );
}
