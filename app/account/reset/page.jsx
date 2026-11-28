import ResetPassword from "@/components/ResetPassword";
import SimplePage from "@/components/SimplePage";

export const metadata = { title: "Set a new password", robots: { index: false } };

export default function ResetPage() {
  return (
    <SimplePage title="Set a new password">
      <ResetPassword />
    </SimplePage>
  );
}
