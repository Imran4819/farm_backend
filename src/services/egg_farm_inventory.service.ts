import EggFarmInventoryModel from "../models/egg_farm_inventory.model";
import EggFarmAlertModel from "../models/egg_farm_alert.model";
import { Op } from "sequelize";

class EggFarmInventoryService {
  async getAllInventory(query?: any) {
    const whereCondition: any = {};
    if (query && query.name) {
      whereCondition.name = {
        [Op.iLike]: `%${query.name}%`,
      };
    }
    if (query && query.client_id) {
      whereCondition.client_id = query.client_id;
    }
    return await EggFarmInventoryModel.findAll({
      where: whereCondition,
      order: [
        ["category", "ASC"],
        ["name", "ASC"],
      ],
    });
  }

  async getInventoryItemById(id: string, clientId?: string) {
    const where: any = { id };

    if (clientId) {
      where.client_id = clientId;
    }

    return await EggFarmInventoryModel.findOne({
      where,
    });
  }

  async createInventoryItem(data: {
    name: string;
    category: "feed" | "egg" | "medicine" | "general";
    quantity: number;
    unit: string;
    min_threshold: number;
    client_id?: string;
  }) {
    return await EggFarmInventoryModel.create({
      client_id: data.client_id ?? null,
      name: data.name,
      category: data.category,
      quantity: data.quantity,
      unit: data.unit,
      min_threshold: data.min_threshold,
      last_updated: new Date(),
    });
  }

  async replenishInventoryItem(id: string, quantity: number, clientId?: string) {
    const item = await this.getInventoryItemById(id, clientId);
    if (!item) {
      throw new Error("Inventory item not found");
    }

    const newQuantity = Number(item.quantity) + Number(quantity);
    await EggFarmInventoryModel.update(
      {
        quantity: newQuantity,
        last_updated: new Date(),
      },
      { where: clientId ? { id, client_id: clientId } : { id } }
    );

    if (newQuantity > item.min_threshold) {
      await EggFarmAlertModel.destroy({
        where: {
          type: "lowFeed",
          client_id: item.client_id,
          description: {
            [Op.iLike]: `%${item.name}%`,
          },
        },
      });
    }

    return await this.getInventoryItemById(id, clientId);
  }

  async checkStockAlerts(clientId?: string) {
    const items = await EggFarmInventoryModel.findAll({
      where: clientId ? { client_id: clientId } : {},
    });
    for (const item of items) {
      if (item.quantity <= item.min_threshold) {
        const existingAlert = await EggFarmAlertModel.findOne({
          where: {
            type: "lowFeed",
            is_read: false,
            client_id: item.client_id,
            description: {
              [Op.iLike]: `%${item.name}%`,
            },
          },
        });

        if (!existingAlert) {
          await EggFarmAlertModel.create({
            client_id: item.client_id ?? null,
            title: `Low ${item.name} Stock`,
            description: `${item.name} (${Number(item.quantity).toFixed(0)} ${item.unit} remaining) is below threshold.`,
            severity: "high",
            type: "lowFeed",
            timestamp: new Date(),
            is_read: false,
          });
        }
      }
    }
  }
}

export default new EggFarmInventoryService();
