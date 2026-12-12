import OtpModel from "../models/otp.model";
import UserModel from "../models/user.model";
import { generateToken } from "../utils/jwt";
import { ROLES_LIST } from "../utils/roles-constant";
import {
  sendFirebasePhoneOtp,
  verifyFirebasePhoneOtp,
  verifyFirebaseIdToken,
} from "../utils/firebase";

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

class OtpService {
  async sendOtp(data: {
    phone: string;
    recaptchaToken?: string;
    playIntegrityToken?: string;
    purpose?: "login" | "signup" | "change_phone";
    client_id?: string;
    user_id?: string;
  }) {
    const phone = normalizePhone(data.phone);
    if (!phone) {
      throw new Error("Phone number is required");
    }

    const { sessionInfo, projectId } = await sendFirebasePhoneOtp(
      phone,
      data.recaptchaToken,
      data.playIntegrityToken
    );

    const existingUser = data.user_id
      ? await UserModel.findByPk(data.user_id)
      : await UserModel.findOne({ where: { phone } });

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const otpRecord = await OtpModel.create({
      client_id: data.client_id ?? existingUser?.getDataValue("client_id") ?? null,
      user_id: existingUser?.getDataValue("id") ?? null,
      phone,
      session_info: sessionInfo,
      provider: "firebase",
      purpose: data.purpose || "login",
      status: "pending",
      expires_at: expiresAt,
    });

    return {
      success: true,
      message: "OTP sent successfully via Firebase",
      projectId,
      otpId: otpRecord.id,
      phone,
      sessionInfo,
      expiresAt,
    };
  }

  async verifyOtp(data: {
    phone?: string;
    otp: string;
    sessionInfo?: string;
    name?: string;
    email?: string;
    role?: string;
    client_id?: string;
  }) {
    const formattedPhone = normalizePhone(data.phone);
    const code = data.otp;

    if (!code) {
      throw new Error("OTP code is required");
    }

    if (data.role && !ROLES_LIST.includes(data.role)) {
      throw new Error(`Invalid role. Allowed roles are: ${ROLES_LIST.join(", ")}`);
    }

    let otpRecord: OtpModel | null = null;
    if (data.sessionInfo) {
      otpRecord = await OtpModel.findOne({
        where: { session_info: data.sessionInfo, status: "pending" },
        order: [["created_at", "DESC"]],
      });
    } else if (formattedPhone) {
      otpRecord = await OtpModel.findOne({
        where: { phone: formattedPhone, status: "pending" },
        order: [["created_at", "DESC"]],
      });
    }

    const sessionInfo = data.sessionInfo || otpRecord?.session_info;
    if (!sessionInfo) {
      throw new Error("OTP session not found. Please request a new OTP");
    }

    if (otpRecord && Date.now() > new Date(otpRecord.expires_at).getTime()) {
      await otpRecord.update({ status: "expired", updated_at: new Date() });
      throw new Error("OTP expired");
    }

    const verified = await verifyFirebasePhoneOtp(sessionInfo, code);
    const verifiedPhone = normalizePhone(verified.phoneNumber) || formattedPhone;

    if (!verifiedPhone) {
      throw new Error("Verified phone number missing");
    }

    let user = await UserModel.findOne({ where: { phone: verifiedPhone } });

    if (!user && data.email) {
      user = await UserModel.findOne({ where: { email: data.email } });
    }

    if (user) {
      await user.update({
        phone: user.getDataValue("phone") || verifiedPhone,
        name: user.getDataValue("name") || data.name || null,
        client_id: user.getDataValue("client_id") ?? data.client_id ?? null,
        enabled: true,
        updated_at: new Date(),
      });
    } else {
      user = await UserModel.create({
        phone: verifiedPhone,
        email: data.email || null,
        name: data.name || null,
        role: data.role || "businessowner",
        client_id: data.client_id ?? null,
        enabled: true,
      });
    }

    if (otpRecord) {
      await otpRecord.update({
        status: "verified",
        firebase_uid: verified.localId,
        user_id: user.getDataValue("id"),
        verified_at: new Date(),
        updated_at: new Date(),
      });
    } else {
      await OtpModel.create({
        client_id: user.getDataValue("client_id") ?? null,
        user_id: user.getDataValue("id"),
        phone: verifiedPhone,
        session_info: sessionInfo,
        provider: "firebase",
        purpose: "login",
        status: "verified",
        firebase_uid: verified.localId,
        expires_at: new Date(),
        verified_at: new Date(),
      });
    }

    const token = generateToken({
      id: user.getDataValue("id"),
      email: user.getDataValue("email"),
      role: user.getDataValue("role"),
      client_id: user.getDataValue("client_id"),
    });

    return {
      success: true,
      message: "OTP verified successfully",
      token,
      firebaseIdToken: verified.idToken,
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

  async verifyFirebaseToken(data: {
    idToken: string;
    name?: string;
    email?: string;
    role?: string;
    client_id?: string;
  }) {
    if (!data.idToken) {
      throw new Error("Firebase idToken is required");
    }

    if (data.role && !ROLES_LIST.includes(data.role)) {
      throw new Error(`Invalid role. Allowed roles are: ${ROLES_LIST.join(", ")}`);
    }

    const firebaseUser = await verifyFirebaseIdToken(data.idToken);
    const verifiedPhone = normalizePhone(firebaseUser.phoneNumber);
    const verifiedEmail = firebaseUser.email || data.email || null;

    if (!verifiedPhone && !verifiedEmail) {
      throw new Error("Firebase token does not contain a phone number or email");
    }

    let user = verifiedPhone
      ? await UserModel.findOne({ where: { phone: verifiedPhone } })
      : null;

    if (!user && verifiedEmail) {
      user = await UserModel.findOne({ where: { email: verifiedEmail } });
    }

    if (user) {
      await user.update({
        phone: user.getDataValue("phone") || verifiedPhone || null,
        email: user.getDataValue("email") || verifiedEmail,
        name: user.getDataValue("name") || data.name || firebaseUser.displayName || null,
        client_id: user.getDataValue("client_id") ?? data.client_id ?? null,
        enabled: true,
        updated_at: new Date(),
      });
    } else {
      user = await UserModel.create({
        phone: verifiedPhone || null,
        email: verifiedEmail,
        name: data.name || firebaseUser.displayName || null,
        role: data.role || "businessowner",
        client_id: data.client_id ?? null,
        enabled: true,
      });
    }

    if (verifiedPhone) {
      await OtpModel.create({
        client_id: user.getDataValue("client_id") ?? null,
        user_id: user.getDataValue("id"),
        phone: verifiedPhone,
        provider: "firebase",
        purpose: "login",
        status: "verified",
        firebase_uid: firebaseUser.localId,
        expires_at: new Date(),
        verified_at: new Date(),
      });
    }

    const token = generateToken({
      id: user.getDataValue("id"),
      email: user.getDataValue("email"),
      role: user.getDataValue("role"),
      client_id: user.getDataValue("client_id"),
    });

    return {
      success: true,
      message: "Firebase OTP authentication successful",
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

  async getOtpHistory(query?: { client_id?: string; phone?: string }) {
    const where: any = {};
    if (query?.client_id) {
      where.client_id = query.client_id;
    }
    if (query?.phone) {
      where.phone = normalizePhone(query.phone);
    }

    return await OtpModel.findAll({
      where,
      order: [["created_at", "DESC"]],
    });
  }
}

export default new OtpService();
