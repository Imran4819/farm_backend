import googleServices from "../config/google-services.json";

const IDENTITY_TOOLKIT_BASE = "https://identitytoolkit.googleapis.com/v1";

function getFirebaseConfig() {
  const apiKey =
    process.env.FIREBASE_API_KEY ||
    googleServices?.client?.[0]?.api_key?.[0]?.current_key;
  const projectId = googleServices?.project_info?.project_id;

  if (!apiKey) {
    throw new Error("Firebase API key missing in google-services.json");
  }

  return { apiKey, projectId };
}

async function callIdentityToolkit(endpoint: string, payload: Record<string, any>) {
  const { apiKey } = getFirebaseConfig();
  const response = await fetch(`${IDENTITY_TOOLKIT_BASE}/${endpoint}?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data: any = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "Firebase Identity Toolkit request failed";
    throw new Error(message);
  }

  return data;
}

export async function sendFirebasePhoneOtp(
  phoneNumber: string,
  recaptchaToken?: string,
  playIntegrityToken?: string
) {
  const payload: Record<string, any> = { phoneNumber };
  if (recaptchaToken) {
    payload.recaptchaToken = recaptchaToken;
  }
  if (playIntegrityToken) {
    payload.playIntegrityToken = playIntegrityToken;
  }

  const data = await callIdentityToolkit("accounts:sendVerificationCode", payload);
  return {
    sessionInfo: data.sessionInfo as string,
    projectId: getFirebaseConfig().projectId,
  };
}

export async function verifyFirebasePhoneOtp(sessionInfo: string, code: string) {
  const data = await callIdentityToolkit("accounts:signInWithPhoneNumber", {
    sessionInfo,
    code,
  });

  return {
    idToken: data.idToken as string,
    refreshToken: data.refreshToken as string,
    expiresIn: data.expiresIn as string,
    localId: data.localId as string,
    isNewUser: Boolean(data.isNewUser),
    phoneNumber: data.phoneNumber as string,
  };
}

export async function verifyFirebaseIdToken(idToken: string) {
  const data = await callIdentityToolkit("accounts:lookup", { idToken });
  const firebaseUser = data?.users?.[0];

  if (!firebaseUser) {
    throw new Error("Invalid Firebase ID token");
  }

  return {
    localId: firebaseUser.localId as string,
    phoneNumber: firebaseUser.phoneNumber as string | undefined,
    email: firebaseUser.email as string | undefined,
    displayName: firebaseUser.displayName as string | undefined,
  };
}
