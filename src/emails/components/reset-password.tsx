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

type ResetPasswordEmailProps = {
  name: string;
  url: string;
};

export default function ResetPasswordEmail({
  name,
  url,
}: ResetPasswordEmailProps) {
  return (
    <Html lang="en">
      <Tailwind config={{ presets: [pixelBasedPreset] }}>
        <Head />
        <Preview>Reset your Dev Cache password</Preview>
        <Body className="bg-gray-100 font-sans">dev
          <Container className="mx-auto my-10 max-w-120 rounded-lg bg-white p-8">
            <Heading className="m-0 text-2xl font-semibold text-gray-900">
              Reset your password
            </Heading>
            <Text className="text-base text-gray-700">Hi {name},</Text>
            <Text className="text-base text-gray-700">
              We received a request to reset the password for your DevVault
              account. Choose a new password using the button below. This link
              expires in 1 hour.
            </Text>
            <Section className="my-6 text-center">
              <Button
                href={url}
                className="rounded-md bg-gray-900 px-5 py-3 text-sm font-semibold text-white"
              >
                Reset password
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
              If you didn&apos;t ask to reset your password, you can ignore this
              email. Your password won&apos;t change.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

// Sample data for the React Email preview server (npm run email:dev).
ResetPasswordEmail.PreviewProps = {
  name: "Ada",
  url: "http://localhost:3000/api/auth/reset-password/preview?callbackURL=%2Freset-password",
} satisfies ResetPasswordEmailProps;