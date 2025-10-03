import ForgottenEmail from "@/components/emails/ForgottenPassword";
import { Resend } from "resend";
import { toast } from "sonner";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendForgottenPasswordEmail = async (
  email: string,
  name: string,
  url: string
) => {
  try {
    const { data, error } = await resend.emails.send({
      from: `Mylo <mylo-noreply@jptr.cloud>`,
      to: [email],
      subject: `Forgotten Password Request`,
      react: ForgottenEmail({
        name: name,
        url: url,
      }),
    });

    if (error) {
      //   toast.error("Failed to send email. Please try again later");
      console.log(error);
      return;
    }
  } catch (e) {
    // toast.error("Failed to send email. Please try again later");
  }
};
