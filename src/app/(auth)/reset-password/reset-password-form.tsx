"use client";

import { useEffect, useState, useTransition } from "react";

import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { ActionButton } from "@/components/action-button";
import { PasswordField } from "@/components/auth/password-field";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/lib/navigation-paths";
import {
  ResetPasswordValues,
  resetPasswordSchema,
} from "@/validation/auth/auth-validation";

export function ResetPasswordForm({ token }: { token: string }) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      passwordConfirmation: "",
    },
  });

  // Reset form on mount
  useEffect(() => {
    form.reset(form.formState.defaultValues);
  }, [form]);

  // Handle form submit
  async function onSubmit({ newPassword }: ResetPasswordValues) {
    setSuccessMessage(null);
    setErrorMessage(null);

    const { error } = await authClient.resetPassword({
      newPassword,
      token,
    });

    if (error) {
      setErrorMessage(error.message || "Something went wrong");
      return;
    }

    setSuccessMessage("Password has been reset. You can now sign in.");
    setIsRedirecting(true); // keeps the button loading during the 3s wait
    form.reset();

    setTimeout(() => {
      startTransition(() => {
        router.push(ROUTES.SIGN_IN);
      });
    }, 3000);
  }

  const loading = form.formState.isSubmitting || isRedirecting || isPending;

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="max-w-sm w-full mx-auto">
        <CardHeader>
          <CardTitle className="text-lg font-bold">Reset Password</CardTitle>
          <CardDescription>
            Set a new password for your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {successMessage && (
            <Alert
              variant="success"
              className="mb-4 flex items-center flex-wrap"
            >
              {successMessage}
            </Alert>
          )}

          {errorMessage && (
            <Alert variant="error" className="mb-4 flex items-center flex-wrap">
              {errorMessage}
            </Alert>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              {/* Password */}
              <Controller
                name="newPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <PasswordField
                    field={field}
                    fieldState={fieldState}
                    label="Password"
                    placeholder="Create a password"
                  />
                )}
              />

              {/* Confirm Password */}
              <Controller
                name="passwordConfirmation"
                control={form.control}
                render={({ field, fieldState }) => (
                  <PasswordField
                    field={field}
                    fieldState={fieldState}
                    label="Confirm Password"
                    placeholder="Re-enter your password"
                  />
                )}
              />
            </FieldGroup>

            {/* Reset Button */}
            <ActionButton loading={loading} className="w-full mt-4">
              Reset
            </ActionButton>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
