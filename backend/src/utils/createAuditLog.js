import AuditLog from "../models/AuditLog.js";

const createAuditLog = async ({
  performedBy,
  action,
  entityType,
  entityId,
  description,
  before = null,
  after = null,
  ipAddress = null,
}) => {
  try {
    await AuditLog.create({
      performedBy,
      action,
      entityType,
      entityId,
      description,
      before,
      after,
      ipAddress,
    });
  } catch (error) {
    // Audit failure must not break the main operation
    console.error("Audit Log Error:", error.message);
  }
};

export default createAuditLog;