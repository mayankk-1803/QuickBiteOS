import React from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { CommandPalette } from '@/components/shell/CommandPalette';
import { requireSession } from '@/auth/requireSession';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSession();
  return (
    <AppShell user={user}>
      {children}
      <CommandPalette />
    </AppShell>
  );
}
