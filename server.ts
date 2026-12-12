import dotenv from "dotenv";
dotenv.config();
import { app } from "./app";
import sequelize from "./src/config/db";

const start = async () => {
  try {
    await sequelize.sync();
    try {
      await sequelize.query("ALTER TABLE clients DROP COLUMN IF EXISTS user_id;");
      const clientScopedTables = [
        "users",
        "otps",
        "egg_farm_sheds",
        "egg_farm_inventory",
        "egg_farm_sales",
        "egg_farm_production_logs",
        "egg_farm_alerts",
      ];

      for (const tableName of clientScopedTables) {
        await sequelize.query(
          `ALTER TABLE IF EXISTS ${tableName} ADD COLUMN IF NOT EXISTS client_id CHAR(36);`
        );
      }

      await sequelize.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS temprory_phone VARCHAR(255);");
      await sequelize.query("ALTER TABLE egg_farm_sales ADD COLUMN IF NOT EXISTS notes TEXT;");
      await sequelize.query("ALTER TABLE egg_farm_production_logs ADD COLUMN IF NOT EXISTS trays DOUBLE PRECISION DEFAULT 0;");
      console.log("Database migrated successfully");
    } catch (migrateErr) {
      console.error("Migration error (non-fatal):", migrateErr);
    }
    console.log("Database connected");

    await app.listen({
      port: Number(process.env.PORT) || 9000,
      host: "0.0.0.0",
    });
    console.log("Server running on port", process.env.PORT || 9000);
  } catch (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
};

start();
