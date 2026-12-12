import EggFarmAlertModel from "../models/egg_farm_alert.model";

class EggFarmAlertService {
  async getAllAlerts(query?: any) {
    const where: any = {};

    if (query?.client_id) {
      where.client_id = query.client_id;
    }

    return await EggFarmAlertModel.findAll({
      where,
      order: [["timestamp", "DESC"]],
    });
  }

  async createAlert(data: {
    title: string;
    description: string;
    severity: "low" | "medium" | "high";
    type: "productionDrop" | "lowFeed" | "highTemp" | "vaccineDue";
    timestamp?: Date;
    is_read?: boolean;
    client_id?: string;
  }) {
    return await EggFarmAlertModel.create({
      client_id: data.client_id ?? null,
      title: data.title,
      description: data.description,
      severity: data.severity,
      type: data.type,
      timestamp: data.timestamp || new Date(),
      is_read: data.is_read || false,
    });
  }

  async markAlertAsRead(id: string, query?: any) {
    const where: any = { id };

    if (query?.client_id) {
      where.client_id = query.client_id;
    }

    await EggFarmAlertModel.update({ is_read: true }, { where });
    return await EggFarmAlertModel.findOne({ where });
  }

  async markAllAlertsAsRead(query?: any) {
    const where: any = {};

    if (query?.client_id) {
      where.client_id = query.client_id;
    }

    await EggFarmAlertModel.update({ is_read: true }, { where });
    return true;
  }
}

export default new EggFarmAlertService();
