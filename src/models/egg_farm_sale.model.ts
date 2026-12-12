import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";

class EggFarmSaleModel extends Model {
  public id!: string;
  public client_id!: string | null;
  public buyer_name!: string;
  public quantity_eggs!: number;
  public price_per_egg!: number;
  public total_amount!: number;
  public payment_status!: string;
  public date!: Date;
  public notes!: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

EggFarmSaleModel.init(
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
    buyer_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity_eggs: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    price_per_egg: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
    },
    total_amount: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      defaultValue: 0.0,
    },
    payment_status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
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
    tableName: "egg_farm_sales",
    timestamps: false,
  }
);

export default EggFarmSaleModel;
