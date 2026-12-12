import EggFarmSaleModel from "../models/egg_farm_sale.model";
import EggFarmInventoryModel from "../models/egg_farm_inventory.model";
import egg_farm_inventoryService from "./egg_farm_inventory.service";
import { Op } from "sequelize";

class EggFarmSaleService {
  async getAllSales(query?: any) {
    const whereCondition: any = {};
    if (query && query.buyerName) {
      whereCondition.buyer_name = {
        [Op.iLike]: `%${query.buyerName}%`,
      };
    }
    if (query && query.client_id) {
      whereCondition.client_id = query.client_id;
    }
    return await EggFarmSaleModel.findAll({
      where: whereCondition,
      order: [["date", "DESC"]],
    });
  }

  async createSaleRecord(data: {
    buyerName: string;
    quantityEggs: number;
    pricePerEgg: number;
    paymentStatus: "paid" | "pending";
    notes?: string;
    client_id?: string;
  }) {
    const eggWhere: any = { category: "egg" };
    if (data.client_id) {
      eggWhere.client_id = data.client_id;
    }

    const eggItem = await EggFarmInventoryModel.findOne({
      where: eggWhere,
    });

    const availableQty = eggItem ? Number(eggItem.quantity) : 0;
    if (!eggItem || availableQty < Number(data.quantityEggs)) {
      throw new Error(
        `Insufficient egg stock in inventory. Available: ${availableQty.toFixed(0)} pcs, requested: ${data.quantityEggs} pcs.`
      );
    }

    const total = Number(data.quantityEggs) * Number(data.pricePerEgg);
    const sale = await EggFarmSaleModel.create({
      client_id: data.client_id ?? null,
      buyer_name: data.buyerName,
      quantity_eggs: data.quantityEggs,
      price_per_egg: data.pricePerEgg,
      total_amount: total,
      payment_status: data.paymentStatus,
      date: new Date(),
      notes: data.notes || null,
    });

    const newQty = availableQty - Number(data.quantityEggs);
    await EggFarmInventoryModel.update(
      {
        quantity: newQty,
        last_updated: new Date(),
      },
      { where: { id: eggItem.id } }
    );

    await egg_farm_inventoryService.checkStockAlerts(data.client_id);

    return sale;
  }
}

export default new EggFarmSaleService();
