export interface UserAttributes {
  id: string;
  client_id?: string | null;
  name?: string | null;
  email?: string | null;
  password?: string | null;
  phone?: string | null;
  role: string;
  enabled: boolean;
  otp?: string | null;
  otp_expiry?: Date | null;
  temprory_phone?: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface UserCreationAttributes extends Partial<UserAttributes> {}
