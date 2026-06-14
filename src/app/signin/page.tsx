import { AuthForm } from "@/components/auth-form";
import { signInAction } from "@/app/(auth)/actions";

export default function SignInPage() {
  return (
    <AuthForm
      action={signInAction}
      alternateHref="/signup"
      alternateLabel="Create one"
      alternateText="Don’t have an account?"
      description="Sign in to see your own journal, tasks, projects, and calendar."
      fields={[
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
          placeholder: "Enter your password",
        },
      ]}
      submitLabel="Sign in"
      title="Welcome back"
    />
  );
}
