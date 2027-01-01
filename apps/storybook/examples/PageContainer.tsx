// The padding and the width of a page inside `Shell`, the same on every page.

import { PageContainer, PageHeader, SectionCard } from '@sckyzo/cosmos-react';

export const AccountPage = () => (
  <PageContainer width="narrow" className="space-y-6">
    <PageHeader title="Account" />
    <SectionCard title="Profile">Your name and your photo.</SectionCard>
  </PageContainer>
);
