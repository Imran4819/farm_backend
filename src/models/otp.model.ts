import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db";
import UserModel from "./user.model";

class OtpModel extends Model {
  public id!: string;
  public client_id!: string | null;
  public user_id!: string | null;
  public phone!: string;
  public session_info!: string | null;
  public provider!: string;
  public purpose!: "login" | "signup" | "change_phone";
  public status!: "pending" | "verified" | "expired";
  public firebase_uid!: string | null;
  public expires_at!: Date;
  public verified_at!: Date | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

OtpModel.init(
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
    user_id: {
      type: DataTypes.CHAR(36),
      allowNull: true,
      defaultValue: null,
      references: {
        model: "users",
        key: "id",
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    session_info: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    provider: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "firebase",
    },
    purpose: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "login",
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
    },
    firebase_uid: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    verified_at: {
      type: DataTypes.DATE,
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
    tableName: "otps",
    timestamps: false,
  }
);

OtpModel.belongsTo(UserModel, {
  foreignKey: "user_id",
  as: "user",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

UserModel.hasMany(OtpModel, {
  foreignKey: "user_id",
  as: "otps",
});

export default OtpModel;
