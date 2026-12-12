import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";

class EggFarmInventoryModel extends Model {
  public id!: string;
  public client_id!: string | null;
  public name!: string;
  public category!: string;
  public quantity!: number;
  public unit!: string;
  public min_threshold!: number;
  public last_updated!: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

EggFarmInventoryModel.init(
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
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
    },
    unit: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    min_threshold: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
    },
    last_updated: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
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
    tableName: "egg_farm_inventory",
    timestamps: false,
  }
);

export default EggFarmInventoryModel;
