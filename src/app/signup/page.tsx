import { AuthForm } from "@/components/auth-form";
import { signUpAction } from "@/app/(auth)/actions";

export default function SignUpPage() {
  return (
    <AuthForm
      action={signUpAction}
      alternateHref="/signin"
      alternateLabel="Sign in"
      alternateText="Already have an account?"
      description="Create an account so your journal, tasks, calendar, and projects belong to you."
      fields={[
        {
          label: "Name",
          name: "name",
          placeholder: "Your name",
        },
        {
          label: "Email",
          name: "email",
          type: "email",
          placeholder: "you@example.com",
        },
        {
          label: "Password",
          name: "password",
          type: "password",
          placeholder: "At least 8 characters",
        },
        {
          label: "Confirm password",
          name: "confirmPassword",
          type: "password",
          placeholder: "Enter password again",
        },
      ]}
      submitLabel="Create account"
      title="Create your account"
    />
  );
}
