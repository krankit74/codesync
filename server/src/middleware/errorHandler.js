import AppError from "../utils/AppError.js";

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const code = err.statusCode ?? err.status;

  const statusCode =
    Number.isInteger(code) && code >= 400 && code <= 599
      ? code
      : 500;

  let message = "Internal server error";

  if (err instanceof AppError && statusCode < 500) {
    message = err.message;
  } else if (err.type === "entity.parse.failed") {
    message = "Invalid JSON body";
  } else if (statusCode === 413) {
    message = "Request body is too large";
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

export default errorHandler;