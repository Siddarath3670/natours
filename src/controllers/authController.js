import { promisify } from "util";
import { User } from "../models/userModel.js";
import catchAsync from "../utils/catchAsync.js";
import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";
import sendMail from "../utils/email.js";
import crypto from "crypto";
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};
const createSendTOken = (user, statusCode, res) => {
  const token = signToken(user._id);
  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
  };
  if (process.env.NODE_ENV === "production") cookieOptions.secure = true;
  res.cookie("jwt", token, cookieOptions);
  //remoev pass from output
  user.password = undefined;

  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user,
    },
  });
};
const signUp = catchAsync(async (req, res, next) => {
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
    role: req.body.role,
    passwordChangedAt: req.body.passwordChangedAt,
  });
  createSendTOken(newUser, 201, res);
});

const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  //if email and pass exists
  if (!email || !password) {
    return next(new AppError("Please provide email and password", 400));
  }

  //check if user exists and pass is correct(
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect email or password", 401));
  }
  //console.log(user);

  //if everything is ok Send token
  createSendTOken(user, 201, res);
});

const protect = catchAsync(async (req, res, next) => {
  let token;
  //1. get the token and check if it exixts
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }
  console.log(token);
  if (!token) {
    return next(
      new AppError("you are not logged in please log in to get access", 401)
    );
  }

  //2. verifictaion/validate the token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  //console.log(decoded);

  //3. chekc if user exists
  const freshUser = await User.findById(decoded.id);
  if (!freshUser) {
    return next(
      new AppError("the user belonging to this token no longer exists", 401)
    );
  }
  //4. check if user changed the password after the token was issued{
  if (freshUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError(
        "user recently cahnged the password please log in again ",
        401
      )
    );
  }
  //grant access to the protected route
  req.user = freshUser;
  res.locals.user = freshUser;
  next();
});
//only for rendered pages
const isLoggedIn = async (req, res, next) => {
  //1. get the token and check if it exixts
  if (req.cookies.jwt) {
    try {
      // 1) verify token
      const decoded = await promisify(jwt.verify)(
        req.cookies.jwt,
        process.env.JWT_SECRET
      );

      // 2) Check if user still exists
      const currentUser = await User.findById(decoded.id);
      if (!currentUser) {
        return next();
      }

      // 3) Check if user changed password after the token was issued
      if (currentUser.changedPasswordAfter(decoded.iat)) {
        return next();
      }

      // THERE IS A LOGGED IN USER
      res.locals.user = currentUser;
      return next();
    } catch (err) {
      return next();
    }
  }

  next();
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    //roles["admin","lead-guide"]
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("you do not have permision to do this operation", 403)
      );
    }
    next();
  };
};
const forgotPassword = catchAsync(async (req, res, next) => {
  //get user based on email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new AppError("there is no user with email id", 404));
  }
  //gen the random reset token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  //send it to users mail
  const resetUrl = `${req.protocol}://${req.get(
    "host"
  )}/api/v1/users/resetPassword/${resetToken}`;

  const message = `forgot your pass submit a patch req woth your new password and confirm password to ${resetUrl} \n if you didnt req a password reset so please ignore this mail `;

  try {
    await sendMail({
      email: user.email,
      subject: "your password reset token limited for 10 min",
      message,
    });
    res.status(200).json({
      status: "success",
      message: "Token sent to email!",
      resetToken, // For testing only — don’t include this in real production response
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    //console.log(error);

    return next(new AppError("there was an error sending the email", 500));
  }
});
const resetPassword = catchAsync(async (req, res, next) => {
  //get user based on token
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  //if token has not expired and there is a user then set the new password
  if (!user) {
    return next(new AppError("token is invalid or expired", 400));
  }
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordResetExpires = undefined;
  user.passwordResetToken = undefined;
  await user.save();
  //update the changedPasswordAt propery fot the user
  createSendTOken(user, 201, res);
});

const updatePassword = catchAsync(async (req, res, next) => {
  //user from collection
  const user = await User.findById(req.user.id).select("+password");
  //check pass correction
  if (!(await user.correctPassword(req.body.passwordCurrent, user.password))) {
    return next(new AppError("your current password is wrong", 401));
  }
  //if correct then update the pass
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  await user.save();
  //log in with n
  createSendTOken(user, 201, res);
});

const logout = (req, res) => {
  res.cookie("jwt", "loggoedout", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({
    staus: "success",
  });
};

export {
  signUp,
  login,
  protect,
  restrictTo,
  forgotPassword,
  resetPassword,
  updatePassword,
  isLoggedIn,
  logout,
};
