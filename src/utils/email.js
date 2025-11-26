import nodemailer from "nodemailer";

const sendMail = async (options) => {
  //create a transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  //define the email options
  const mailOptions = {
    from: "Siddarath mamadapur <dvirtual755@io>",
    to: options.email,
    subject: options.subject,
    text: options.message,
    //html:
  };
  //send the mail with mnode mailer
  await transporter.sendMail(mailOptions);
};

export default sendMail;
