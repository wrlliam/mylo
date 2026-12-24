import ForgottenEmail from "@/components/emails/ForgottenPassword";
import { env } from "@/env";
import { Resend } from "resend";

export const sendForgottenPasswordEmail = async (email: string, name: string, url: string) => {
  if (!env.RESEND_API_KEY) {
    console.warn("Password reset requested, but RESEND_API_KEY is not set, so no email was sent");
    return;
  }
  const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
    from: env.EMAIL_FROM,
    to: [email],
    subject: "Reset your Mylo password",
    react: ForgottenEmail({ name, url }),
  });
  if (error) console.error("Password reset email failed", error);
};
