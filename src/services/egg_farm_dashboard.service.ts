import EggFarmShedModel from "../models/egg_farm_shed.model";
import EggFarmProductionModel from "../models/egg_farm_production.model";
import EggFarmInventoryModel from "../models/egg_farm_inventory.model";
import EggFarmSaleModel from "../models/egg_farm_sale.model";
import EggFarmAlertModel from "../models/egg_farm_alert.model";
import { Op } from "sequelize";

class EggFarmDashboardService {
  async getDashboardSummary(query?: any) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const clientId = query?.client_id;

    const sheds = await EggFarmShedModel.findAll({
      where: clientId ? { client_id: clientId } : {},
      order: [["name", "ASC"]],
    });
    const alerts = await EggFarmAlertModel.findAll({
      where: clientId ? { client_id: clientId } : {},
      order: [["timestamp", "DESC"]],
    });
    const inventory = await EggFarmInventoryModel.findAll({
      where: clientId ? { client_id: clientId } : {},
      order: [
        ["category", "ASC"],
        ["name", "ASC"],
      ],
    });

    const todayProductionLogs = await EggFarmProductionModel.findAll({
      where: {
        date: {
          [Op.between]: [startOfToday, endOfToday],
        },
        ...(clientId ? { client_id: clientId } : {}),
      },
    });

    const todaySales = await EggFarmSaleModel.findAll({
      where: {
        date: {
          [Op.between]: [startOfToday, endOfToday],
        },
        ...(clientId ? { client_id: clientId } : {}),
      },
    });

    const allSales = await EggFarmSaleModel.findAll({
      where: clientId ? { client_id: clientId } : {},
    });

    const totalEggsProducedToday = todayProductionLogs.reduce(
      (sum, log) => sum + Number(log.eggs_collected),
      0
    );
    const totalEggsSoldToday = todaySales.reduce(
      (sum, sale) => sum + Number(sale.quantity_eggs),
      0
    );
    const revenueToday = todaySales.reduce(
      (sum, sale) => sum + Number(sale.total_amount),
      0
    );

    const totalFeedConsumedToday = todayProductionLogs.reduce(
      (sum, log) => sum + Number(log.feed_consumed_kg),
      0
    );
    const feedCostToday = totalFeedConsumedToday * 0.35;
    const netProfitToday = revenueToday - feedCostToday;

    const totalActiveBirds = sheds.reduce(
      (sum, s) => sum + Number(s.active_birds),
      0
    );
    const totalSickBirds = sheds.reduce(
      (sum, s) => sum + Number(s.sick_birds),
      0
    );
    const mortalityCountToday = sheds.reduce(
      (sum, s) => sum + Number(s.mortality_count),
      0
    );

    const averageMortalityRate =
      sheds.length === 0
        ? 0
        : sheds.reduce((sum, s) => {
            const denom = Number(s.active_birds) + Number(s.mortality_count);
            const rate =
              denom === 0 ? 0.0 : (Number(s.mortality_count) / denom) * 100;
            return sum + rate;
          }, 0) / sheds.length;

    const avgEggSellingPrice =
      allSales.length === 0
        ? 0
        : allSales.reduce((sum, sale) => sum + Number(sale.price_per_egg), 0) /
          allSales.length;

    const totalPendingPayments = allSales
      .filter((sale) => sale.payment_status === "pending")
      .reduce((sum, sale) => sum + Number(sale.total_amount), 0);

    const weather = {
      temperature: 26.5,
      humidity: 64.0,
      condition: "Partly Cloudy",
      rainForecast: "20% chance of showers later today",
    };

    return {
      stats: {
        totalEggsProducedToday,
        totalEggsSoldToday,
        revenueToday,
        feedCostToday,
        netProfitToday,
        mortalityCountToday,
        totalActiveBirds,
        totalSickBirds,
        averageMortalityRate: parseFloat(averageMortalityRate.toFixed(2)),
        avgEggSellingPrice: parseFloat(avgEggSellingPrice.toFixed(4)),
        totalPendingPayments,
      },
      weather,
      sheds,
      alerts,
      inventory,
    };
  }
}

export default new EggFarmDashboardService();
