import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config({ path: "./.env" });

const test = async () => {
  console.log("Using SMTP settings:");
  console.log("Host:", process.env.MAIL_HOST);
  console.log("Port:", process.env.MAIL_PORT);
  console.log("User:", process.env.MAIL_USER);
  console.log("Pass:", process.env.MAIL_PASS ? "********" : "undefined");
  console.log("From:", process.env.MAIL_FROM);

  let transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT || "2525", 10),
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  try {
    let result = await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: "sharmapravin016@gmail.com",
      subject: "Trading App - SMTP test",
      text: "Hello! This is a test mail to diagnose email delivery issue.",
    });
    console.log("SUCCESS!", result);
  } catch (error) {
    console.error("FAILED TO SEND:", error);
  }
};

test();
