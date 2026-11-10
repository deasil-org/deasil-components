import type { Meta, StoryObj } from "@storybook/react";
import { PasswordReset, SignIn, SignUp } from "./auth.tsx";

const meta = {
  title: "Scenarios/Sign in, sign up and password reset",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignInStory: Story = {
  name: "Sign in",
  parameters: {
    docs: { description: { story: "Enter the password `wrong-password` to see an error come back from the server." } },
  },
  render: () => <SignIn />,
};

export const SignUpStory: Story = {
  name: "Sign up",
  parameters: {
    docs: {
      description: {
        story:
          "The password has a show and hide button and a strength hint. The hint is illustrative sample content. Submit it empty to see the summary of errors.",
      },
    },
  },
  render: () => <SignUp />,
};

export const SignUpPhone: Story = {
  name: "Sign up, phone width",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => <SignUp />,
};

export const PasswordResetStory: Story = {
  name: "Password reset",
  render: () => <PasswordReset />,
};
