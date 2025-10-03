import { Tailwind, Button, Container, Text } from "@react-email/components";

export type ForgottenEmailProps = {
  url: string;
  name: string;
};
export default function ForgottenEmail(props: ForgottenEmailProps) {
  return (
    <Tailwind>
      <Container>
        <Button
          className="box-border w-full rounded-[8px]text-secondary-foreground shadow-xs  hover:bg-blue-600 bg-blue-700 px-[12px] py-[12px] text-center font-semibold text-white"
          href={props.url}
        >
          Get started
        </Button>
      </Container>
    </Tailwind>
  );
}
