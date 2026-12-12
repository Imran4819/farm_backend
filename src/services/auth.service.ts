import { generateOTP } from "../utils/otp";
import { sendEmail } from "../utils/mail";
import { sendSMS } from "../utils/sms";
import { generateToken } from "../utils/jwt";
import User from "../models/user.model";
import { ROLES_LIST } from "../utils/roles-constant";
import bcrypt from "bcrypt";

function normalizePhone(phone: string | undefined): string | undefined {
  if (!phone) return phone;
  const trimmed = phone.trim();
  if (trimmed.startsWith("+")) {
    return trimmed;
  }
  if (/^\d{10}$/.test(trimmed)) {
    return `+91${trimmed}`;
  }
  if (/^\d{12}$/.test(trimmed) && trimmed.startsWith("91")) {
    return `+${trimmed}`;
  }
  return trimmed;
}

export class AuthService {
  async signup(data: any) {
    let { email, name, password, phone, client_id } = data;
    phone = normalizePhone(phone);

    if (!email || !password || !name) {
      throw new Error("Email, Name and Password are required");
    }

    if (data.role && !ROLES_LIST.includes(data.role)) {
      throw new Error(`Invalid role. Allowed roles are: ${ROLES_LIST.join(", ")}`);
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      name,
      password: hashedPassword,
      phone,
      role: data.role || "businessowner",
      client_id: client_id ?? null,
    });

    const token = generateToken({
      id: user.getDataValue("id"),
      email: user.getDataValue("email"),
      role: user.getDataValue("role"),
      client_id: user.getDataValue("client_id"),
    });

    return {
      message: "User registered successfully",
      token,
      user: {
        id: user.getDataValue("id"),
        email: user.getDataValue("email"),
        name: user.getDataValue("name"),
        role: user.getDataValue("role"),
        client_id: user.getDataValue("client_id"),
      },
    };
  }

  async verifyOtp(email: string | undefined, phone: string | undefined, otp: string) {
    const formattedPhone = normalizePhone(phone);
    let user = null;
    if (email) {
      user = await User.findOne({ where: { email } });
    }
    if (!user && formattedPhone) {
      user = await User.findOne({ where: { phone: formattedPhone } });
    }

    if (!user) throw new Error("User not found");

    if (user.getDataValue("otp") !== otp) {
      throw new Error("Invalid OTP");
    }

    const otpExpiry = user.getDataValue("otp_expiry");
    if (!otpExpiry || Date.now() > new Date(otpExpiry).getTime()) {
      throw new Error("OTP expired");
    }

    await user.update({
      otp: null,
      otp_expiry: null,
    });

    const token = generateToken({
      id: user.getDataValue("id"),
      email: user.getDataValue("email"),
      role: user.getDataValue("role"),
      client_id: user.getDataValue("client_id"),
    });

    return {
      message: "Login successful",
      token,
      user: {
        id: user.getDataValue("id"),
        email: user.getDataValue("email"),
        name: user.getDataValue("name"),
        role: user.getDataValue("role"),
        client_id: user.getDataValue("client_id"),
      },
    };
  }

  async resendOtp(email: string | undefined, phone: string | undefined) {
    const formattedPhone = normalizePhone(phone);
    let user = null;
    if (email) {
      user = await User.findOne({ where: { email } });
    }
    if (!user && formattedPhone) {
      user = await User.findOne({ where: { phone: formattedPhone } });
    }

    if (!user) {
      throw new Error("User not found");
    }

    const otp = generateOTP();
    const expiry = new Date(Date.now() + 5 * 60 * 1000);

    await user.update({
      otp,
      otp_expiry: expiry,
    });

    if (email) {
      await sendEmail(email, otp, user.getDataValue("name"));
    }
    const userPhone = user.getDataValue("phone");

    if (userPhone) {
      await sendSMS(userPhone, otp);
    }
    return {
      message: `OTP resent successfully to ${email || phone}`,
    };
  }

  async resetPassword(data: any) {
    const { email, newPassword } = data;

    if (!email || !newPassword) {
      throw new Error("Email and new password required");
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      throw new Error("User not found");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await user.update({
      password: hashedPassword,
    });

    return {
      message: "Password reset successful",
    };
  }

  async generateOtp(data: any) {
    let { email, phone, client_id } = data;
    phone = normalizePhone(phone);

    if (!email && !phone) {
      throw new Error("Email or phone required");
    }

    const otp = generateOTP();
    const expiry = new Date(Date.now() + 5 * 60 * 1000);

    let user = null;
    if (email) {
      user = await User.findOne({ where: { email } });
    }
    if (!user && phone) {
      user = await User.findOne({ where: { phone } });
    }

    if (user) {
      await user.update({
        otp,
        otp_expiry: expiry,
      });
    } else {
      user = await User.create({
        email,
        phone,
        otp,
        otp_expiry: expiry,
        client_id: client_id ?? null,
      });
    }

    if (email) {
      await sendEmail(email, otp, user.getDataValue("name"));
    }

    if (phone) {
      await sendSMS(phone, otp);
    }

    return {
      message: "OTP generated and sent successfully",
    };
  }

  async login(data: any) {
    let { email, phone, password } = data;
    phone = normalizePhone(phone);

    if (!password) {
      throw new Error("Password is required");
    }

    if (!email && !phone) {
      throw new Error("Email or phone number is required");
    }

    let user = null;
    if (email) {
      user = await User.findOne({ where: { email } });
    }
    if (!user && phone) {
      user = await User.findOne({ where: { phone } });
    }

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isMatch = await bcrypt.compare(
      password,
      user.getDataValue("password")
    );

    if (!isMatch) {
      throw new Error("Invalid credentials");
    }

    const token = generateToken({
      id: user.getDataValue("id"),
      email: user.getDataValue("email"),
      role: user.getDataValue("role"),
      client_id: user.getDataValue("client_id"),
    });

    return {
      message: "Login successful",
      token,
      user: {
        id: user.getDataValue("id"),
        email: user.getDataValue("email"),
        name: user.getDataValue("name"),
        phone: user.getDataValue("phone"),
        role: user.getDataValue("role"),
        client_id: user.getDataValue("client_id"),
      },
    };
  }

  async changePhoneRequest(data: any) {
    let { userId, phone } = data;
    phone = normalizePhone(phone);

    if (!phone) {
      throw new Error("New phone number required");
    }

    const user = await User.findByPk(userId);
    if (!user) throw new Error("User not found");

    const otp = generateOTP();
    const expiry = new Date(Date.now() + 5 * 60 * 1000);

    await User.update(
      {
        temprory_phone: phone,
        otp,
        otp_expiry: expiry,
      },
      {
        where: { id: userId },
      }
    );

    await sendSMS(phone, otp);

    return {
      message: "OTP sent to new phone number",
    };
  }

  async verifyChangePhone(data: any) {
    const { userId, otp } = data;

    const user = await User.findByPk(userId);
    if (!user) throw new Error("User not found");

    if (user.getDataValue("otp") !== otp) {
      throw new Error("Invalid OTP");
    }

    const otpExpiry = user.getDataValue("otp_expiry");
    if (!otpExpiry || Date.now() > new Date(otpExpiry).getTime()) {
      throw new Error("OTP expired");
    }

    const newPhone = user.getDataValue("temprory_phone");

    if (!newPhone) {
      throw new Error("No phone change request found");
    }

    await user.update({
      phone: newPhone,
      temprory_phone: null,
      otp: null,
      otp_expiry: null,
    });

    return {
      message: "Phone number updated successfully",
      phone: newPhone,
    };
  }
}
