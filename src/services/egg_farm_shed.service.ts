import EggFarmShedModel from "../models/egg_farm_shed.model";
import EggFarmAlertModel from "../models/egg_farm_alert.model";
import UserModel from "../models/user.model";

class EggFarmShedService {
  async getAllSheds(query?: { workerId?: string; client_id?: string }) {
    const where: any = {};

    if (query?.workerId) {
      where.worker_id = query.workerId;
    }

    if (query?.client_id) {
      where.client_id = query.client_id;
    }

    return await EggFarmShedModel.findAll({
      where,
      include: [
        {
          model: UserModel,
          as: "worker",
          attributes: ["id", "name", "email", "phone"],
          required: false,
        },
      ],
      order: [["name", "ASC"]],
    });
  }

  async getShedById(id: string, clientId?: string) {
    const where: any = { id };

    if (clientId) {
      where.client_id = clientId;
    }

    return await EggFarmShedModel.findOne({
      where,
      include: [
        {
          model: UserModel,
          as: "worker",
          attributes: ["id", "name", "email", "phone"],
          required: false,
        },
      ],
    });
  }

  async assignWorkerToShed(shedId: string, workerId: string, clientId?: string) {
    const shed = await this.getShedById(shedId, clientId);
    if (!shed) throw new Error("Shed not found");
    await EggFarmShedModel.update(
      { worker_id: workerId },
      { where: clientId ? { id: shedId, client_id: clientId } : { id: shedId } }
    );
    return await this.getShedById(shedId, clientId);
  }

  async createShed(data: {
    name: string;
    active_birds: number;
    sick_birds?: number;
    mortality_count?: number;
    temperature?: number;
    humidity?: number;
    feed_availability_pct?: number;
    water_flow_ok?: boolean;
    worker_id?: string;
    client_id?: string;
  }) {
    return await EggFarmShedModel.create({
      client_id: data.client_id ?? null,
      name: data.name,
      active_birds: data.active_birds,
      sick_birds: data.sick_birds || 0,
      mortality_count: data.mortality_count || 0,
      temperature: data.temperature || 25.0,
      humidity: data.humidity || 60.0,
      feed_availability_pct: data.feed_availability_pct || 100.0,
      water_flow_ok:
        data.water_flow_ok !== undefined ? data.water_flow_ok : true,
      worker_id: data.worker_id || null,
    });
  }

  async updateBirdStatus(
    id: string,
    sickCount: number,
    mortalityCount: number,
    clientId?: string
  ) {
    const shed = await this.getShedById(id, clientId);
    if (!shed) {
      throw new Error("Shed not found");
    }

    const newActiveBirds = Math.max(
      0,
      Number(shed.active_birds) - Number(mortalityCount)
    );
    const newMortalityCount =
      Number(shed.mortality_count) + Number(mortalityCount);

    await EggFarmShedModel.update(
      {
        sick_birds: sickCount,
        mortality_count: newMortalityCount,
        active_birds: newActiveBirds,
        updated_at: new Date(),
      },
      { where: clientId ? { id, client_id: clientId } : { id } }
    );

    if (mortalityCount > 5) {
      await EggFarmAlertModel.create({
        client_id: shed.client_id ?? null,
        title: "High Mortality Rate",
        description: `Shed ${shed.name.replace("Shed ", "")} recorded ${mortalityCount} deaths in a single day.`,
        severity: "high",
        type: "productionDrop",
        timestamp: new Date(),
        is_read: false,
      });
    }

    return await this.getShedById(id, clientId);
  }
}

export default new EggFarmShedService();
