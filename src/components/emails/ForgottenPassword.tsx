import { Body, Button, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";

const text = { color: "#525252", fontSize: "15px", lineHeight: "24px" };

export default function ForgottenEmail({ name, url }: { name: string; url: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Choose a new password for Mylo</Preview>
      <Body style={{ backgroundColor: "#fafafa", fontFamily: "system-ui, sans-serif", padding: "32px 0" }}>
        <Container style={{ backgroundColor: "#ffffff", border: "1px solid #e5e5e5", borderRadius: "12px", padding: "32px" }}>
          <Heading style={{ color: "#171717", fontSize: "20px", fontWeight: 500, margin: 0 }}>Reset your password</Heading>
          <Text style={text}>Hi {name}, use the button below to choose a new password for your Mylo account.</Text>
          <Button
            href={url}
            style={{ backgroundColor: "#cf2e2a", borderRadius: "8px", color: "#ffffff", fontSize: "14px", padding: "12px 20px" }}
          >
            Choose a new password
          </Button>
          <Text style={{ ...text, fontSize: "13px" }}>
            The link works for one hour. If you did not ask for this, you can ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
