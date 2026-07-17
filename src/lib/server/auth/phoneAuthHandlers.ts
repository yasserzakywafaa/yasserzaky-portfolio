import "server-only";

import { randomUUID } from "crypto";

import {
  PhoneOtpService,
  isPhoneAuthConfiguredError,
} from "@/src/lib/server/auth/PhoneOtpService";
import { setAuthCookies } from "@/src/lib/server/auth/setAuthCookies";
import { tokenService } from "@/src/lib/server/auth/tokenService";
import {
  DBCollectionsEnum,
  readDocumentByField,
  saveUserDataToDb,
  updateUserInDb,
} from "@/src/lib/server/db/mongo";
import { jsonCreated, jsonError, jsonOk } from "@/src/lib/server/http/responses";
import {
  AuthProviderEnum,
  getInitialUserData,
  sanitizeUserForResponse,
  type User,
} from "@/src/lib/server/types/user";

const OTP_CODE_REGEX = /^\d{4,8}$/;

export const normalizeAndValidatePhoneNumber = (
  rawPhoneNumber?: string,
): string | null => {
  if (!rawPhoneNumber) {
    return null;
  }

  const normalizedPhoneNumber =
    PhoneOtpService.normalizePhoneNumber(rawPhoneNumber);

  if (!PhoneOtpService.isValidPhoneNumber(normalizedPhoneNumber)) {
    return null;
  }

  return normalizedPhoneNumber;
};

export const phoneAuthErrorResponse = (error: unknown) => {
  const errorMessage =
    error instanceof Error ? error.message : "Phone auth request failed.";
  const statusCode = isPhoneAuthConfiguredError(errorMessage) ? 503 : 500;
  return jsonError(errorMessage, statusCode);
};

export const sendRegisterOtp = async (phoneNumber?: string) => {
  const normalizedPhoneNumber = normalizeAndValidatePhoneNumber(phoneNumber);
  if (!normalizedPhoneNumber) {
    return jsonError(
      "Please provide a valid phone number in E.164 format.",
      400,
    );
  }

  const existingUser = (await readDocumentByField<User>(
    "phoneNumber",
    normalizedPhoneNumber,
    DBCollectionsEnum.users,
  )) as User | null;

  if (existingUser) {
    return jsonError(
      "This phone number is already registered. Please login instead.",
      409,
    );
  }

  await PhoneOtpService.sendOtp(normalizedPhoneNumber, "register");
  return jsonOk({ message: "OTP sent successfully." });
};

export const verifyRegisterOtp = async (body: {
  phoneNumber?: string;
  otpCode?: string;
  firstName?: string;
  lastName?: string;
  gender?: string;
  language?: string;
}) => {
  const normalizedPhoneNumber = normalizeAndValidatePhoneNumber(
    body.phoneNumber,
  );
  if (!normalizedPhoneNumber) {
    return jsonError(
      "Please provide a valid phone number in E.164 format.",
      400,
    );
  }

  if (!body.otpCode || !OTP_CODE_REGEX.test(body.otpCode.trim())) {
    return jsonError("Please provide a valid OTP code.", 400);
  }

  if (!body.firstName?.trim()) {
    return jsonError("First name is required to create an account.", 400);
  }

  const existingUser = (await readDocumentByField<User>(
    "phoneNumber",
    normalizedPhoneNumber,
    DBCollectionsEnum.users,
  )) as User | null;

  if (existingUser) {
    return jsonError(
      "This phone number is already registered. Please login instead.",
      409,
    );
  }

  const isOtpVerified = await PhoneOtpService.verifyOtp(
    normalizedPhoneNumber,
    body.otpCode,
    "register",
  );

  if (!isOtpVerified) {
    return jsonError("Invalid or expired OTP code.", 400);
  }

  const newUser: User = {
    ...getInitialUserData(),
    userId: `phone-${randomUUID()}`,
    email: "",
    phoneNumber: normalizedPhoneNumber,
    phoneVerified: true,
    name: {
      givenName: body.firstName.trim(),
      familyName: body.lastName?.trim() || "",
    },
    picture: "",
    provider: AuthProviderEnum.phone,
    verified: true,
    gender: body.gender?.trim() || undefined,
    preferences: {
      theme: "dark",
      notifications: false,
      languagePreference: body.language?.trim() || "en",
    },
    lastLogin: new Date(),
  };

  const newUserId = await saveUserDataToDb(newUser);
  if (!newUserId) {
    throw new Error("Failed to create a new user.");
  }

  const savedUser: User = {
    ...newUser,
    _id: newUserId,
  };

  const tokenPair = tokenService.generateTokenPair({
    userId: newUserId.toString(),
    email: savedUser.email || "",
  });

  const response = jsonCreated({
    message: "Phone number verified. Account created successfully.",
    user: sanitizeUserForResponse(savedUser),
  });
  setAuthCookies(response, tokenPair);
  return response;
};

export const sendLoginOtp = async (phoneNumber?: string) => {
  const normalizedPhoneNumber = normalizeAndValidatePhoneNumber(phoneNumber);
  if (!normalizedPhoneNumber) {
    return jsonError(
      "Please provide a valid phone number in E.164 format.",
      400,
    );
  }

  const existingUser = (await readDocumentByField<User>(
    "phoneNumber",
    normalizedPhoneNumber,
    DBCollectionsEnum.users,
  )) as User | null;

  if (!existingUser) {
    return jsonError(
      "No account found with this phone number. Please register.",
      404,
    );
  }

  if (!existingUser.phoneVerified && !existingUser.verified) {
    return jsonError("This phone number is not verified yet.", 403);
  }

  await PhoneOtpService.sendOtp(normalizedPhoneNumber, "login");
  return jsonOk({ message: "OTP sent successfully." });
};

export const verifyLoginOtp = async (body: {
  phoneNumber?: string;
  otpCode?: string;
}) => {
  const normalizedPhoneNumber = normalizeAndValidatePhoneNumber(
    body.phoneNumber,
  );
  if (!normalizedPhoneNumber) {
    return jsonError(
      "Please provide a valid phone number in E.164 format.",
      400,
    );
  }

  if (!body.otpCode || !OTP_CODE_REGEX.test(body.otpCode.trim())) {
    return jsonError("Please provide a valid OTP code.", 400);
  }

  const existingUser = (await readDocumentByField<User>(
    "phoneNumber",
    normalizedPhoneNumber,
    DBCollectionsEnum.users,
  )) as User | null;

  if (!existingUser) {
    return jsonError(
      "No account found with this phone number. Please register.",
      404,
    );
  }

  if (!existingUser.phoneVerified && !existingUser.verified) {
    return jsonError("This phone number is not verified yet.", 403);
  }

  const isOtpVerified = await PhoneOtpService.verifyOtp(
    normalizedPhoneNumber,
    body.otpCode,
    "login",
  );

  if (!isOtpVerified) {
    return jsonError("Invalid or expired OTP code.", 400);
  }

  if (!existingUser._id) {
    throw new Error("User document is missing _id.");
  }

  const updatedUser = (await updateUserInDb(existingUser._id.toString(), {
    lastLogin: new Date(),
    phoneVerified: true,
    verified: true,
    provider: existingUser.provider || AuthProviderEnum.phone,
  })) as User | null;

  const authenticatedUser = updatedUser || existingUser;

  const tokenPair = tokenService.generateTokenPair({
    userId: authenticatedUser._id?.toString() || existingUser._id.toString(),
    email: authenticatedUser.email || "",
  });

  const response = jsonOk({
    message: "Login successful.",
    user: sanitizeUserForResponse(authenticatedUser),
  });
  setAuthCookies(response, tokenPair);
  return response;
};
