/**
 * فئة الخطأ المخصصة لجميع أخطاء التطبيق التشغيلية (Operational Errors).
 */
export class AppError extends Error {
  constructor(
    message,
    { statusCode = 500, code = 'INTERNAL_ERROR', fieldErrors = null, isOperational = true } = {}
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}
