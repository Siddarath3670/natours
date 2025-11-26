import AppError from "../utils/appError.js";

const handleCastErrorDB = (err) => {
  const message = `invalid ${err.path}:${err.value}`;
  return new AppError(message, 400);
};
const handleDuplicateFieldsDB = (err) => {
  const value = err.keyValue ? Object.values(err.keyValue)[0] : "unknown";

  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new AppError(message, 400); //
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const messgae = `invalid input data${errors.join(". ")}`;
  return new AppError(messgae, 400);
};
const handleJWTError = () => {
  return new AppError("invalid token please log in again", 401);
};
const handleJWTExpiredError = () => {
  return new AppError("Your Token has expired so please log in again", 401);
};

const sendErrorDev = (err, req, res) => {
  //api
  if (req.originalUrl.startsWith("/api")) {
    return res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack,
    });
  } else {
    console.error("error", err);
    //rendered website
    return res.status(err.statusCode).render("error", {
      title: "something went wrong",
      msg: err.message,
    });
  }
};
const sendErrorProd = (err, req, res) => {
  //operational,trusted send to msg to client
  if (req.originalUrl.startsWith("/api")) {
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    }
    //programing error or other unknown erroe :dont leak error details
    else {
      console.error("error", err);
      return res.status(500).json({
        status: "error",
        message: "something went wrong",
      });
    }
  } else {
    if (err.isOperational) {
      return res.status(err.statusCode).render("error", {
        title: "something went wrong",
        msg: err.message,
      });
    }
    //programing error or other unknown erroe :dont leak error details
    else {
      console.error("error", err);
      return res.status(err.statusCode).render("error", {
        title: "something went wrong",
        msg: "please try again later",
      });
    }
  }
};

const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";
  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, req, res);
  } else if (process.env.NODE_ENV === "production") {
    let error = Object.create(err);

    if (error.name === "CastError") {
      error = handleCastErrorDB(error);
    }
    if (error.name === "ValidationError") {
      error = handleValidationErrorDB(error);
    }
    if (error.code === 11000) {
      error = handleDuplicateFieldsDB(error);
    }
    if (error.name === "JsonWebTokenError") {
      error = handleJWTError();
    }
    if (error.name === "TokenExpiredError") {
      error = handleJWTExpiredError();
    }
    sendErrorProd(error, req, res);
  }
};
export default globalErrorHandler;
