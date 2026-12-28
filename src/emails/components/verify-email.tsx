import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
  pixelBasedPreset,
} from "react-email";

type VerifyEmailProps = {
  name: string;
  url: string;
};

export default function VerifyEmail({ name, url }: VerifyEmailProps) {
  return (
    <Html lang="en">
      <Tailwind config={{ presets: [pixelBasedPreset] }}>
        <Head />
        <Preview>Confirm your email address to finish signing up</Preview>
        <Body className="bg-gray-100 font-sans">
          <Container className="mx-auto my-10 max-w-120 rounded-lg bg-white p-8">
            <Heading className="m-0 text-2xl font-semibold text-gray-900">
              Verify your email
            </Heading>
            <Text className="text-base text-gray-700">Hi {name},</Text>
            <Text className="text-base text-gray-700">
              Thanks for signing up for DevVault. Confirm your email address to
              activate your account. This link expires in 1 hour.
            </Text>
            <Section className="my-6 text-center">
              <Button
                href={url}
                className="rounded-md bg-gray-900 px-5 py-3 text-sm font-semibold text-white"
              >
                Verify email
              </Button>
            </Section>
            <Text className="text-sm text-gray-500">
              If the button doesn&apos;t work, open this link:{" "}
              <Link href={url} className="break-all text-gray-700 underline">
                {url}
              </Link>
            </Text>
            <Hr className="my-6 border-gray-200" />
            <Text className="m-0 text-xs text-gray-400">
              If you didn&apos;t create a Dev Cache account, you can ignore this
              email.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

// Sample data for the React Email preview server (npm run email:dev).
VerifyEmail.PreviewProps = {
  name: "Ada",
  url: "http://localhost:3000/api/auth/verify-email?token=preview",
} satisfies VerifyEmailProps;