import { FastifyRequest, FastifyReply } from "fastify";
import eggFarmDashboardService from "../services/egg_farm_dashboard.service";
import eggFarmShedService from "../services/egg_farm_shed.service";
import eggFarmProductionService from "../services/egg_farm_production.service";
import egg_farm_inventoryService from "../services/egg_farm_inventory.service";
import eggFarmSaleService from "../services/egg_farm_sale.service";
import eggFarmAlertService from "../services/egg_farm_alert.service";
import eggFarmSeeder from "../services/egg_farm_seeder";

class EggFarmController {
  async getDashboard(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      await eggFarmSeeder.seedIfEmpty(client_id);
      const query = {
        ...(request.query as any),
        client_id,
      };
      const summary = await eggFarmDashboardService.getDashboardSummary(query);
      return reply.send({
        success: true,
        data: summary,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error fetching dashboard summary",
        error: error.message || error,
      });
    }
  }

  async getAllSheds(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = (request as any).user;
      const { client_id } = request.params as { client_id: string };
      const workerId = user?.role === "worker" ? user.id : undefined;
      const sheds = await eggFarmShedService.getAllSheds({
        workerId,
        client_id,
      });
      return reply.send({
        success: true,
        data: sheds,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error fetching sheds",
        error: error.message || error,
      });
    }
  }

  async createShed(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const body = {
        ...(request.body as any),
        client_id,
      };
      const shed = await eggFarmShedService.createShed(body);
      return reply.code(201).send({
        success: true,
        message: "Shed created successfully",
        data: shed,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error creating shed",
        error: error.message || error,
      });
    }
  }

  async assignWorkerToShed(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id, client_id } = request.params as { id: string; client_id: string };
      const { workerId } = request.body as { workerId: string };
      if (!workerId) {
        return reply.code(400).send({
          success: false,
          message: "workerId is required",
        });
      }
      const shed = await eggFarmShedService.assignWorkerToShed(
        id,
        workerId,
        client_id
      );
      return reply.send({
        success: true,
        message: "Worker assigned to shed successfully",
        data: shed,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error assigning worker to shed",
        error: error.message || error,
      });
    }
  }

  async updateBirdStatus(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id, client_id } = request.params as { id: string; client_id: string };
      const { sickCount, mortalityCount } = request.body as {
        sickCount: number;
        mortalityCount: number;
      };

      if (sickCount === undefined || mortalityCount === undefined) {
        return reply.code(400).send({
          success: false,
          message: "sickCount and mortalityCount are required",
        });
      }

      const shed = await eggFarmShedService.updateBirdStatus(
        id,
        sickCount,
        mortalityCount,
        client_id
      );
      return reply.send({
        success: true,
        message: "Bird status updated successfully",
        data: shed,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error updating bird status",
        error: error.message || error,
      });
    }
  }

  async getAllProductionLogs(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const query = {
        ...(request.query as any),
        client_id,
      };
      const logs = await eggFarmProductionService.getAllProductionLogs(query);
      return reply.send({
        success: true,
        data: logs,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error fetching production logs",
        error: error.message || error,
      });
    }
  }

  async createProductionLog(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const body = {
        ...(request.body as any),
        client_id,
      } as {
        shedId: string;
        eggsCollected: number;
        feedConsumedKg: number;
        waterConsumedL: number;
        notes?: string;
        client_id?: string;
      };

      if (
        !body.shedId ||
        body.eggsCollected === undefined ||
        body.feedConsumedKg === undefined ||
        body.waterConsumedL === undefined
      ) {
        return reply.code(400).send({
          success: false,
          message:
            "shedId, eggsCollected, feedConsumedKg, and waterConsumedL are required",
        });
      }

      const log = await eggFarmProductionService.createProductionLog(body);
      return reply.code(201).send({
        success: true,
        message: "Production log added successfully",
        data: log,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error logging production",
        error: error.message || error,
      });
    }
  }

  async getAllInventory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const query = {
        ...(request.query as any),
        client_id,
      };
      const inventory = await egg_farm_inventoryService.getAllInventory(query);
      return reply.send({
        success: true,
        data: inventory,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error fetching inventory items",
        error: error.message || error,
      });
    }
  }

  async replenishInventoryItem(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id, client_id } = request.params as { id: string; client_id: string };
      const { quantity } = request.body as { quantity: number };

      if (quantity === undefined || quantity <= 0) {
        return reply.code(400).send({
          success: false,
          message: "A positive quantity is required",
        });
      }

      const item = await egg_farm_inventoryService.replenishInventoryItem(
        id,
        quantity,
        client_id
      );
      return reply.send({
        success: true,
        message: "Inventory replenished successfully",
        data: item,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error replenishing inventory item",
        error: error.message || error,
      });
    }
  }

  async getAllSales(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const query = {
        ...(request.query as any),
        client_id,
      };
      const sales = await eggFarmSaleService.getAllSales(query);
      return reply.send({
        success: true,
        data: sales,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error fetching sales records",
        error: error.message || error,
      });
    }
  }

  async createSaleRecord(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const body = {
        ...(request.body as any),
        client_id,
      } as {
        buyerName: string;
        quantityEggs: number;
        pricePerEgg: number;
        paymentStatus: "paid" | "pending";
        notes?: string;
        client_id?: string;
      };

      if (
        !body.buyerName ||
        body.quantityEggs === undefined ||
        body.pricePerEgg === undefined ||
        !body.paymentStatus
      ) {
        return reply.code(400).send({
          success: false,
          message:
            "buyerName, quantityEggs, pricePerEgg, and paymentStatus are required",
        });
      }

      const sale = await eggFarmSaleService.createSaleRecord(body);
      return reply.code(201).send({
        success: true,
        message: "Sale record logged successfully",
        data: sale,
      });
    } catch (error: any) {
      const isValidationError =
        error.message && error.message.includes("Insufficient egg stock");
      return reply.code(isValidationError ? 400 : 500).send({
        success: false,
        message: error.message || "Error creating sale record",
        error: error.message || error,
      });
    }
  }

  async getAllAlerts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const query = {
        ...(request.query as any),
        client_id,
      };
      const alerts = await eggFarmAlertService.getAllAlerts(query);
      return reply.send({
        success: true,
        data: alerts,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error fetching alerts",
        error: error.message || error,
      });
    }
  }

  async markAlertAsRead(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id, client_id } = request.params as { id: string; client_id: string };
      const query = {
        ...(request.query as any),
        client_id,
      };
      const alert = await eggFarmAlertService.markAlertAsRead(id, query);
      return reply.send({
        success: true,
        message: "Alert marked as read successfully",
        data: alert,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error marking alert as read",
        error: error.message || error,
      });
    }
  }

  async markAllAlertsAsRead(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { client_id } = request.params as { client_id: string };
      const query = {
        ...(request.query as any),
        client_id,
      };
      await eggFarmAlertService.markAllAlertsAsRead(query);
      return reply.send({
        success: true,
        message: "All alerts marked as read successfully",
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        message: "Error marking all alerts as read",
        error: error.message || error,
      });
    }
  }
}

export default new EggFarmController();
