import type { Metadata } from "next";
import { Clause, LegalPage, WriteToUs } from "@/components/legal";
import { env } from "@/env";

export const metadata: Metadata = { title: "Privacy policy" };
export const dynamic = "force-dynamic"; // which outside services are on is only known on the running server

export default function PrivacyPage() {
  const ideas = env.ALPHA_MODE && !!env.DISCORD_WEBHOOK_URL;
  const email = !!env.RESEND_API_KEY;
  return (
    <LegalPage
      title="Privacy policy"
      updated="25 December 2026"
      intro="Mylo stores what your family types in, so the chore chart works. No ads, no tracking, nothing sold. “We” is the person who runs this Mylo, and is responsible for the data on it."
    >
      <Clause title="What we store about you">
        <ul>
          <li>Your name and email address</li>
          <li>Your password and your parent PIN, stored scrambled and never as plain text</li>
          <li>For each sign-in: the time, the IP address and the type of browser, to keep you signed in and protect your account</li>
        </ul>
      </Clause>
      <Clause title="What we store about your children">
        <p>Only what you or they enter. Children have no email address and no account of their own.</p>
        <ul>
          <li>The name you give them, which can be a nickname, and their age if you fill it in</li>
          <li>The face and colours they picked, and a scrambled PIN if you set one</li>
          <li>Their chores, points, rewards and the dates of each, and what you gave bonus points for. Badges and what the buddy wears are worked out from these</li>
          <li>The reward they save for, what they add to a team goal, and until when their chores are paused</li>
          <li>
            Photos they add to a finished chore, until you check it. A photo is never needed to finish one. We take out where
            and with what it was taken, store it encrypted, and delete it as soon as you say yes or no
          </li>
        </ul>
        <p>We use this to run Mylo for your family, as you asked us to when you signed up, and for nothing else.</p>
      </Clause>
      <Clause title="Who can see it">
        <ul>
          <li>You, when signed in. Photos are only shown to you and the grown-ups you invite</li>
          <li>
            A grown-up you invite, and you see their name and email address. They see and can change everything about your
            children, chores and rewards, until you remove them or they leave
          </li>
          <li>
            Anyone who has your family link can see your children&apos;s names and faces. They can also open the screen of a
            child without a PIN, so set one if the link leaves your home. That signs out every device that got in without it
          </li>
          <li>
            Each child, on their own screen, sees their own chores, points and rewards. They also see whose turn a shared chore
            is, and how far the team goal is
          </li>
          <li>We can reach what is on the server, and only look when it is needed to fix or protect Mylo, or when you ask</li>
        </ul>
      </Clause>
      <Clause title="Outside services">
        {ideas || email ? (
          <ul>
            {ideas && (
              <li>
                Discord receives the text of an idea you send with “Suggest an idea”. Your name is not added, so leave personal
                details out of it
              </li>
            )}
            {email && <li>Resend receives your name and email address when you ask for a new password, to send you the link</li>}
          </ul>
        ) : (
          <p>None. Everything stays on the server that runs Mylo.</p>
        )}
      </Clause>
      <Clause title="On your device">
        <p>
          Cookies keep you or your child signed in. The browser also remembers your family link, whether you like it light or
          dark, and which badges your child has already looked at. All of it is needed for Mylo to work, and none of it follows you to other sites.
        </p>
      </Clause>
      <Clause title="How long we keep it">
        <p>
          Photos until you have checked them. Everything else until you ask us to delete it. Removing a child, chore or reward in Mylo hides it but does not delete its history. We
          also keep safety copies of the database, so something deleted can stay in an older copy until that copy is replaced.
        </p>
      </Clause>
      <Clause title="Your rights">
        <p>
          You can ask for a copy of your family&apos;s data, have it corrected or have it deleted, for yourself and for your
          children. To do that, <WriteToUs />. If you are not happy with the answer, you can complain to the data protection
          authority where you live. In the UK that is the ICO.
        </p>
      </Clause>
      <Clause title="Changes">
        <p>When this page changes, the date at the top changes too.</p>
      </Clause>
    </LegalPage>
  );
}
