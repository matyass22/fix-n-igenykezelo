"use client";

import { LoaderCircle, Trash2 } from 'lucide-react';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { hardDeleteTicket } from './actions';

// Végleges törlés: visszafordíthatatlan, ezért megerősítés nélkül nem küldjük el
export function HardDeleteForm({ id, guestName }: { id: string; guestName: string }) {
  return (
    <form action={hardDeleteTicket}>
      <input type="hidden" name="id" value={id} />
      <SubmitButton
        variant="danger-soft"
        size="sm"
        pendingLabel={
          <>
            <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />
            Törlés...
          </>
        }
        onClick={(event) => {
          if (!window.confirm(`Biztosan véglegesen törlöd ${guestName} jegyét? Ez nem vonható vissza.`)) {
            event.preventDefault();
          }
        }}
      >
        <Trash2 size={16} aria-hidden="true" />
        Végleges törlés
        <span className="sr-only">: {guestName}</span>
      </SubmitButton>
    </form>
  );
}
