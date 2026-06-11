import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { mailSender } from "../services/mailSender.js";

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },

  otp: {
    type: String,
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
    expires: 60 * 5, // 5 minutes
  },

  otp_type: {
    type: String,
    enum: ["phone", "email", "reset_password", "reset_pin"],
    required: true,
  },
});

otpSchema.pre("save", async function () {
  if (this.isNew) {
    const salt = await bcrypt.genSalt(10);

    try {
      await sendVerificationMail(
        this.email,
        this.otp,
        this.otp_type
      );
    } catch (mailError) {
      console.warn(
        `[OTP Model] Verification email could not be sent: ${mailError.message}. Proceeding with OTP database save.`
      );
    }

    this.otp = await bcrypt.hash(this.otp, salt);
  }
});

otpSchema.methods.compareOtp = async function (enteredOtp) {
  return await bcrypt.compare(enteredOtp, this.otp);
};

async function sendVerificationMail(email, otp, otp_type) {
  try {
    const mailResponse = await mailSender(
      email,
      otp,
      otp_type
    );

    return mailResponse;
  } catch (error) {
    console.log(error);
    throw error;
  }
}

export default mongoose.model("Otp", otpSchema);