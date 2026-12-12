import EggFarmShedModel from "../models/egg_farm_shed.model";
import EggFarmInventoryModel from "../models/egg_farm_inventory.model";
import EggFarmProductionModel from "../models/egg_farm_production.model";
import EggFarmSaleModel from "../models/egg_farm_sale.model";
import EggFarmAlertModel from "../models/egg_farm_alert.model";

class EggFarmSeeder {
  async seedIfEmpty(clientId?: string) {
    const shedCount = await EggFarmShedModel.count({
      where: clientId ? { client_id: clientId } : {},
    });
    if (shedCount > 0) {
      console.log("Database already seeded");
      return;
    }

    console.log("Seeding initial Egg Farm data...");

    const sheds = [
      {
        name: "Shed A (Layers)",
        active_birds: 5200,
        sick_birds: 18,
        mortality_count: 3,
        temperature: 24.5,
        humidity: 62.0,
        feed_availability_pct: 88.0,
        water_flow_ok: true,
      },
      {
        name: "Shed B (Breeders)",
        active_birds: 4100,
        sick_birds: 8,
        mortality_count: 1,
        temperature: 25.2,
        humidity: 65.0,
        feed_availability_pct: 92.0,
        water_flow_ok: true,
      },
      {
        name: "Shed C (Chicks)",
        active_birds: 2800,
        sick_birds: 4,
        mortality_count: 0,
        temperature: 28.5,
        humidity: 58.0,
        feed_availability_pct: 95.0,
        water_flow_ok: true,
      },
    ];

    const createdSheds = [];
    for (const s of sheds) {
      const cs = await EggFarmShedModel.create({
        ...s,
        client_id: clientId ?? null,
      });
      createdSheds.push(cs);
    }

    const shedAId = createdSheds[0].id;
    const shedBId = createdSheds[1].id;
    const shedCId = createdSheds[2].id;

    const now = new Date();
    const inventory = [
      {
        name: "Layer Mash Feed",
        category: "feed",
        quantity: 4250.0,
        unit: "kg",
        min_threshold: 5000.0,
        last_updated: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      },
      {
        name: "Grower Feed",
        category: "feed",
        quantity: 8600.0,
        unit: "kg",
        min_threshold: 3000.0,
        last_updated: new Date(now.getTime() - 4 * 60 * 60 * 1000),
      },
      {
        name: "Fresh Farm Eggs",
        category: "egg",
        quantity: 14820.0,
        unit: "pcs",
        min_threshold: 1000.0,
        last_updated: new Date(now.getTime() - 10 * 60 * 1000),
      },
      {
        name: "Newcastle Disease Vaccine",
        category: "medicine",
        quantity: 12.0,
        unit: "vials",
        min_threshold: 5.0,
        last_updated: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        name: "Vitamins & Electrolytes",
        category: "medicine",
        quantity: 3.5,
        unit: "liters",
        min_threshold: 10.0,
        last_updated: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      },
    ];

    for (const inv of inventory) {
      await EggFarmInventoryModel.create({
        ...inv,
        client_id: clientId ?? null,
      });
    }

    for (let i = 7; i >= 0; i--) {
      const logDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const random = () => Math.floor(Math.random() * 400);
      await EggFarmProductionModel.create({
        client_id: clientId ?? null,
        shed_id: shedAId,
        date: logDate,
        eggs_collected: 4200 + random(),
        feed_consumed_kg: 620.0 + Math.random() * 40,
        water_consumed_l: 1200.0 + Math.random() * 100,
        notes: `Shed A production log - Day -${i}`,
      });
      await EggFarmProductionModel.create({
        client_id: clientId ?? null,
        shed_id: shedBId,
        date: logDate,
        eggs_collected: 3100 + random(),
        feed_consumed_kg: 490.0 + Math.random() * 30,
        water_consumed_l: 950.0 + Math.random() * 80,
        notes: `Shed B production log - Day -${i}`,
      });
      await EggFarmProductionModel.create({
        client_id: clientId ?? null,
        shed_id: shedCId,
        date: logDate,
        eggs_collected: i === 0 ? 50 : 0,
        feed_consumed_kg: 280.0 + Math.random() * 20,
        water_consumed_l: 600.0 + Math.random() * 50,
        notes: `Shed C production log - Day -${i}`,
      });
    }

    const sales = [
      {
        buyer_name: "Apex Grocers Ltd",
        quantity_eggs: 5000,
        price_per_egg: 0.12,
        total_amount: 600.0,
        payment_status: "paid",
        date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        buyer_name: "FreshMart Wholesalers",
        quantity_eggs: 8000,
        price_per_egg: 0.115,
        total_amount: 920.0,
        payment_status: "paid",
        date: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
      },
      {
        buyer_name: "Golden Yolk Bakers",
        quantity_eggs: 3500,
        price_per_egg: 0.125,
        total_amount: 437.5,
        payment_status: "pending",
        date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        buyer_name: "City Supermarket",
        quantity_eggs: 6000,
        price_per_egg: 0.12,
        total_amount: 720.0,
        payment_status: "paid",
        date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        buyer_name: "Local Farmers Market",
        quantity_eggs: 2000,
        price_per_egg: 0.13,
        total_amount: 260.0,
        payment_status: "pending",
        date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        buyer_name: "Sovereign Foods Inc",
        quantity_eggs: 4500,
        price_per_egg: 0.12,
        total_amount: 540.0,
        payment_status: "paid",
        date: now,
      },
    ];

    for (const s of sales) {
      await EggFarmSaleModel.create({
        ...s,
        client_id: clientId ?? null,
      });
    }

    const alerts = [
      {
        title: "Low Feed Stock Alert",
        description:
          "Layer Mash Feed (4,250 kg remaining) has dropped below the minimum threshold of 5,000 kg.",
        severity: "high",
        type: "lowFeed",
        timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        is_read: false,
      },
      {
        title: "Shed C High Temperature",
        description:
          "Temperature in Shed C reached 28.5°C, exceeding target threshold of 27.0°C.",
        severity: "medium",
        type: "highTemp",
        timestamp: new Date(now.getTime() - 45 * 60 * 1000),
        is_read: false,
      },
      {
        title: "Newcastle Vaccination Due",
        description:
          "Scheduled immunization for Shed B (Breeders) is due in 2 days.",
        severity: "low",
        type: "vaccineDue",
        timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000),
        is_read: false,
      },
      {
        title: "Egg Production Dip Detected",
        description:
          "Shed A collection dropped by 4.5% compared to yesterday's average.",
        severity: "medium",
        type: "productionDrop",
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000),
        is_read: false,
      },
    ];

    for (const a of alerts) {
      await EggFarmAlertModel.create({
        ...a,
        client_id: clientId ?? null,
      });
    }

    console.log("Egg Farm data seeded successfully!");
  }
}

export default new EggFarmSeeder();
