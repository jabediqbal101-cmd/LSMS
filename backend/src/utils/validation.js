import mongoose from "mongoose";

// Required string
export const validateRequiredString = (
  value,
  { min = 1, max = 200 } = {}
) => {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();

  if (trimmed.length < min || trimmed.length > max) {
    return null;
  }

  return trimmed;
};

// Optional string
export const validateOptionalString = (
  value,
  { max = 500 } = {}
) => {
  if (value === undefined) {
    return { valid: true, value: undefined };
  }

  if (typeof value !== "string") {
    return { valid: false, value: null };
  }

  const trimmed = value.trim();

  if (trimmed.length > max) {
    return { valid: false, value: null };
  }

  return {
    valid: true,
    value: trimmed || undefined,
  };
};

// Positive amount (minimum 1, matching current models)
export const validateAmount = (value) => {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    (typeof value === "string" && !value.trim())
  ) {
    return null;
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 1) {
    return null;
  }

  return amount;
};

// Date validation
export const validateDate = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
};

// MongoDB ObjectId validation
export const validateObjectId = (value) => {
  return (
    typeof value === "string" &&
    mongoose.Types.ObjectId.isValid(value) &&
    new mongoose.Types.ObjectId(value).toString() === value
  );
};

// Pagination validation
export const validatePagination = (
  query,
  { defaultPage = 1, defaultLimit = 10, maxLimit = 100 } = {}
) => {
  const rawPage = query.page;
  const rawLimit = query.limit;

  if (
    rawPage !== undefined &&
    (typeof rawPage !== "string" || !/^[1-9]\d*$/.test(rawPage))
  ) {
    return null;
  }

  if (
    rawLimit !== undefined &&
    (typeof rawLimit !== "string" || !/^[1-9]\d*$/.test(rawLimit))
  ) {
    return null;
  }

  const page = rawPage === undefined ? defaultPage : Number(rawPage);
  const limit = rawLimit === undefined ? defaultLimit : Number(rawLimit);

  if (
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > maxLimit
  ) {
    return null;
  }

  return { page, limit };
};

// Search validation
export const validateSearch = (value, maxLength = 100) => {
  if (value === undefined || value === "") {
    return { valid: true, value: "" };
  }

  if (typeof value !== "string") {
    return { valid: false, value: null };
  }

  const search = value.trim();

  if (search.length > maxLength) {
    return { valid: false, value: null };
  }

  return { valid: true, value: search };
};