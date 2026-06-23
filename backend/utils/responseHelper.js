// ═══════════════════════════════════════════════════════════════════
//  utils/response.js — Standardised API response helpers
//
//  All controllers use these helpers so every API response follows
//  an identical envelope shape, making the frontend's job predictable.
//
//  Success envelope:
//    { success: true,  message, data?, meta? }
//
//  Error envelope (handled by errorHandler.js):
//    { success: false, status, message, errors? }
// ═══════════════════════════════════════════════════════════════════

/**
 * Send a successful response.
 *
 * @param {Response}  res
 * @param {number}    statusCode   HTTP status (default 200)
 * @param {string}    message      Human-readable success message
 * @param {*}         [data]       Payload (object, array, or null)
 * @param {object}    [meta]       Pagination / extras  { page, limit, total }
 */
const sendSuccess = (res, statusCode = 200, message = 'Success', data = null, meta = null) => {
  const body = { success: true, message };
  if (data !== null && data !== undefined) body.data = data;
  if (meta)                                body.meta = meta;
  return res.status(statusCode).json(body);
};

/**
 * Convenience wrappers for the most common cases.
 */
const ok      = (res, message, data, meta) => sendSuccess(res, 200, message, data, meta);
const created = (res, message, data)       => sendSuccess(res, 201, message, data);
const noContent = (res)                    => res.status(204).send();

module.exports = { sendSuccess, ok, created, noContent };