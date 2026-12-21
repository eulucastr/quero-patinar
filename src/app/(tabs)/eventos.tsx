import { EmptyState } from '@/components/ui/empty-state';

export default function EventosScreen() {
  return (
    <EmptyState
      icon="calendar"
      tone="event"
      title="Rolês à vista"
      description="Em breve: encontre e divulgue rolês de patins."
    />
  );
}
