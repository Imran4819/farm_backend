import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import EggFarmShedModel from "./egg_farm_shed.model";

class EggFarmProductionModel extends Model {
  public id!: string;
  public client_id!: string | null;
  public shed_id!: string;
  public date!: Date;
  public eggs_collected!: number;
  public trays!: number;
  public feed_consumed_kg!: number;
  public water_consumed_l!: number;
  public notes!: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

EggFarmProductionModel.init(
  {
    id: {
      type: DataTypes.CHAR(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    client_id: {
      type: DataTypes.CHAR(36),
      allowNull: true,
      defaultValue: null,
      references: {
        model: "clients",
        key: "id",
      },
    },
    shed_id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    eggs_collected: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    trays: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
    },
    feed_consumed_kg: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
    },
    water_consumed_l: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: "egg_farm_production_logs",
    timestamps: false,
  }
);

EggFarmShedModel.hasMany(EggFarmProductionModel, {
  foreignKey: "shed_id",
  as: "productionLogs",
});
EggFarmProductionModel.belongsTo(EggFarmShedModel, {
  foreignKey: "shed_id",
  as: "shed",
});

export default EggFarmProductionModel;
