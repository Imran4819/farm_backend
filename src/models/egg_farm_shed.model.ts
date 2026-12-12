import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import UserModel from "./user.model";

class EggFarmShedModel extends Model {
  public id!: string;
  public client_id!: string | null;
  public name!: string;
  public active_birds!: number;
  public sick_birds!: number;
  public mortality_count!: number;
  public temperature!: number;
  public humidity!: number;
  public feed_availability_pct!: number;
  public water_flow_ok!: boolean;
  public worker_id!: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

EggFarmShedModel.init(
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
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    active_birds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    sick_birds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    mortality_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    temperature: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 25.0,
    },
    humidity: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 60.0,
    },
    feed_availability_pct: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 100.0,
    },
    water_flow_ok: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    worker_id: {
      type: DataTypes.CHAR(36),
      allowNull: true,
      defaultValue: null,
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
    tableName: "egg_farm_sheds",
    timestamps: false,
  }
);

EggFarmShedModel.belongsTo(UserModel, {
  foreignKey: "worker_id",
  as: "worker",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

UserModel.hasMany(EggFarmShedModel, {
  foreignKey: "worker_id",
  as: "assignedSheds",
});

export default EggFarmShedModel;
