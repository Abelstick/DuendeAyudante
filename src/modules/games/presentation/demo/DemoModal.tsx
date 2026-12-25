import { Play } from 'lucide-react';
import { ButtonLink } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { DemoPlayer } from './DemoPlayer';
import type { DemoId } from './demos';

/** Ver la explicación animada desde la lista, sin entrar al juego. */
export function DemoModal({ id, name, to, onClose }: { id: DemoId; name: string; to: string; onClose: () => void }) {
  return (
    <Modal
      open
      title={name}
      onClose={onClose}
      footer={
        <ButtonLink to={to} variant="gold" size="lg" icon={<Play className="size-6 fill-current" aria-hidden />}>
          Jugar
        </ButtonLink>
      }
    >
      <DemoPlayer id={id} narrated />
    </Modal>
  );
}
