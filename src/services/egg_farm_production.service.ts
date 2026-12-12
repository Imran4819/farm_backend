import EggFarmProductionModel from "../models/egg_farm_production.model";
import EggFarmShedModel from "../models/egg_farm_shed.model";
import EggFarmInventoryModel from "../models/egg_farm_inventory.model";
import egg_farm_inventoryService from "./egg_farm_inventory.service";
import { Op } from "sequelize";

class EggFarmProductionService {
  async getAllProductionLogs(query?: any) {
    const whereCondition: any = {};

    if (query?.client_id) {
      whereCondition.client_id = query.client_id;
    }

    return await EggFarmProductionModel.findAll({
      where: whereCondition,
      order: [["date", "DESC"]],
      include: [
        {
          model: EggFarmShedModel,
          as: "shed",
        },
      ],
    });
  }

  async createProductionLog(data: {
    shedId: string;
    eggsCollected: number;
    feedConsumedKg: number;
    waterConsumedL: number;
    notes?: string;
    client_id?: string;
  }) {
    const shedWhere: any = { id: data.shedId };
    if (data.client_id) {
      shedWhere.client_id = data.client_id;
    }

    const shed = await EggFarmShedModel.findOne({ where: shedWhere });
    if (!shed) {
      throw new Error("Shed not found");
    }

    const clientId = data.client_id ?? shed.client_id ?? null;

    const traysCount = Number(data.eggsCollected) / 30.0;
    const log = await EggFarmProductionModel.create({
      client_id: clientId,
      shed_id: data.shedId,
      date: new Date(),
      eggs_collected: data.eggsCollected,
      trays: parseFloat(traysCount.toFixed(2)),
      feed_consumed_kg: data.feedConsumedKg,
      water_consumed_l: data.waterConsumedL,
      notes: data.notes || null,
    });

    if (shed) {
      const tempChange = Math.random() - 0.5;
      const humidityChange = Math.random() - 0.5;
      const shedUpdateWhere: any = { id: data.shedId };
      if (clientId) {
        shedUpdateWhere.client_id = clientId;
      }
      await EggFarmShedModel.update(
        {
          temperature: parseFloat((Number(shed.temperature) + tempChange).toFixed(1)),
          humidity: parseFloat((Number(shed.humidity) + humidityChange).toFixed(1)),
          updated_at: new Date(),
        },
        { where: shedUpdateWhere }
      );
    }

    const eggItem = await EggFarmInventoryModel.findOne({
      where: { category: "egg", client_id: clientId },
    });

    if (!eggItem) {
      await EggFarmInventoryModel.create({
        client_id: clientId,
        name: "Fresh Farm Eggs",
        category: "egg",
        quantity: data.eggsCollected,
        unit: "pcs",
        min_threshold: 1000,
        last_updated: new Date(),
      });
    } else {
      await eggItem.increment("quantity", { by: data.eggsCollected });
      await eggItem.update({ last_updated: new Date() });
    }

    if (shed) {
      let feedSearchName = "";
      if (shed.name.includes("A") || shed.name.includes("Layer")) {
        feedSearchName = "Layer";
      } else if (shed.name.includes("B") || shed.name.includes("Grower")) {
        feedSearchName = "Grower";
      }

      if (feedSearchName) {
        const feedItem = await EggFarmInventoryModel.findOne({
          where: {
            category: "feed",
            client_id: clientId,
            name: {
              [Op.iLike]: `%${feedSearchName}%`,
            },
          },
        });

        if (feedItem) {
          const newQty = Math.max(0.0, Number(feedItem.quantity) - data.feedConsumedKg);
          await EggFarmInventoryModel.update(
            {
              quantity: newQty,
              last_updated: new Date(),
            },
            {
              where: clientId
                ? { id: feedItem.id, client_id: clientId }
                : { id: feedItem.id },
            }
          );
        }
      }
    }

    await egg_farm_inventoryService.checkStockAlerts(clientId ?? undefined);

    return log;
  }
}

export default new EggFarmProductionService();
