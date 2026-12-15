import { SetupWizardPage } from '@/views/SetupWizardPage';
import { requireSession } from '@/auth/requireSession';

export default async function SetupPage() {
  await requireSession();
  return <SetupWizardPage />;
}
