import type { Metadata } from "next";
import Link from "next/link";
import { Clause, LegalPage, WriteToUs } from "@/components/legal";

export const metadata: Metadata = { title: "Terms of service" };
export const dynamic = "force-dynamic"; // the contact address is only known on the running server

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      updated="24 December 2026"
      intro="The agreement between you and the person who runs this Mylo, called “we” here. You agree to it when you create an account."
    >
      <Clause title="Who can have an account">
        <p>
          Accounts are for adults: you are at least 18, and the parent or guardian of the children you add, or you have their
          parent&apos;s permission. Children use Mylo under your account and your responsibility. They do not sign up themselves.
        </p>
      </Clause>
      <Clause title="Keeping it safe">
        <p>
          Keep your password and PINs to yourself, and share your family link only with your family. Invite another grown-up only
          if you trust them with your children&apos;s data: they can see and change what you can. Tell us if you think somebody
          else got in.
        </p>
      </Clause>
      <Clause title="What you put in">
        <p>
          Your names, chores and photos stay yours. You allow us to store them and show them to your family, because Mylo cannot
          work without that. We do nothing else with them.
        </p>
        <p>Please do not:</p>
        <ul>
          <li>upload anything illegal or harmful, or photos of people who did not agree to it</li>
          <li>try to get into another family&apos;s account</li>
          <li>overload Mylo or try to break it</li>
        </ul>
      </Clause>
      <Clause title="Points and rewards">
        <p>
          Points are not money and cannot be paid out. Rewards are a promise between you and your child. We do not provide them.
        </p>
      </Clause>
      <Clause title="An early version">
        <p>
          Mylo is free and still being built. It is offered as it is: it can change, have faults, be unavailable or stop. Keep
          your own copy of any photo you would miss.
        </p>
      </Clause>
      <Clause title="Our responsibility">
        <p>
          As far as the law allows, we are not responsible for losses that come from using Mylo or from not being able to use it.
          Nothing here takes away rights the law gives you, or limits responsibility that the law does not let us limit.
        </p>
      </Clause>
      <Clause title="Ending it">
        <p>
          You can stop at any time. To have your account and everything in it deleted, <WriteToUs />. We can close an account that
          breaks these terms.
        </p>
      </Clause>
      <Clause title="Changes and questions">
        <p>
          When these terms change, the date at the top changes too. If you keep using Mylo after that, the new terms apply. For
          questions, <WriteToUs />.
        </p>
        <p>
          What we store about you and your children is in the{" "}
          <Link href="/privacy" className="text-foreground underline underline-offset-4">
            privacy policy
          </Link>
          .
        </p>
      </Clause>
    </LegalPage>
  );
}
