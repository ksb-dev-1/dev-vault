"use client";

import { useEffect, useState, useTransition } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";

import { ActionButton } from "@/components/action-button";
import { PasswordField } from "@/components/auth/password-field";
import { Spinner } from "@/components/spinner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/lib/navigation-paths";
import { SignInValues, signInSchema } from "@/validation/auth/auth-validation";

export function SignInForm() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingProvider, setLoadingProvider] = useState<
    "google" | "github" | null
  >(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // Reset form on mount
  useEffect(() => {
    form.reset(form.formState.defaultValues);
  }, [form]);

  // Handle form submit
  async function onSubmit({ email, password, rememberMe }: SignInValues) {
    setErrorMessage(null);

    const { error } = await authClient.signIn.email({
      email,
      password,
      rememberMe,
    });

    if (error) {
      setErrorMessage(error.message || "Something went wrong");
      return;
    }

    toast.success("Signed in successfully");

    // Keeps isPending true until the dashboard has loaded
    startTransition(() => {
      router.push(ROUTES.DASHBOARD);
    });
  }

  // Handle social sign-in
  async function handleSocialSignIn(provider: "github" | "google") {
    setLoadingProvider(provider);
    setErrorMessage(null);

    const result = await authClient.signIn.social({
      provider,
      callbackURL: ROUTES.DASHBOARD,
    });

    // Only reset on error; on success the browser redirects away
    if (result?.error) {
      setErrorMessage(result.error.message ?? "Something went wrong");
      setLoadingProvider(null);
    }
  }

  const loading = form.formState.isSubmitting || isPending;

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="max-w-sm w-full mx-auto">
        <CardHeader>
          <CardTitle className="text-lg font-bold">
            Sign in to <span className="text-brand">DevVault</span>
          </CardTitle>
          <CardDescription>
            Fill in the fields below to sign in to your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <Alert variant="error" className="mb-4 flex items-center flex-wrap">
              {errorMessage}
            </Alert>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              {/* Email */}
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="your@email.com"
                      autoComplete="off"
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* Password */}
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <PasswordField
                    field={field}
                    fieldState={fieldState}
                    showForgotPassword
                    placeholder="Enter your password"
                  />
                )}
              />
            </FieldGroup>

            {/* Remember me */}
            <Controller
              name="rememberMe"
              control={form.control}
              render={({ field }) => (
                <div className="flex items-center gap-2 mt-4">
                  <Checkbox
                    id={field.name}
                    checked={!!field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                    className={`cursor-pointer ${field.value ? "bg-brand! text-white! dark:text-background! border-brand!" : ""}`}
                  />
                  <FieldLabel htmlFor={field.name} className="cursor-pointer">
                    Remember me
                  </FieldLabel>
                </div>
              )}
            />

            {/* Sign in button */}
            <ActionButton loading={loading} className="w-full mt-4">
              Sign in
            </ActionButton>
          </form>

          <div className="grid grid-cols-2 gap-4 border-t pt-6 mt-6">
            {/* Sign in with google button */}
            <Button
              variant="outline"
              disabled={loadingProvider !== null || loading}
              onClick={() => handleSocialSignIn("google")}
              className="w-full"
            >
              <FcGoogle /> Google {loadingProvider === "google" && <Spinner />}
            </Button>

            {/* Sign in with github button */}
            <Button
              variant="outline"
              disabled={loadingProvider !== null || loading}
              onClick={() => handleSocialSignIn("github")}
              className="w-full"
            >
              <FaGithub /> Github
              {loadingProvider === "github" && <Spinner />}
            </Button>
          </div>
        </CardContent>

        <CardFooter>
          <div className="flex w-full justify-center">
            <p className="text-muted-foreground text-center text-sm">
              Don&apos;t have an account?{" "}
              <Link href="/sign-up" className="underline">
                Sign up
              </Link>
            </p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
