// The number, the date and the code of a payment card, as one field. Send them to your payment
// provider: never to your own server.

import { useState } from 'react';
import { Button, CardFields, type CardValue } from '@sckyzo/cosmos-react';

export function CardForm({ pay }: { pay?: (card: CardValue) => void }) {
  const [card, setCard] = useState<CardValue>({ number: '', expiry: '', cvc: '' });
  const [sent, setSent] = useState(false);
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
        if (card.number && card.expiry && card.cvc) pay?.(card);
      }}
    >
      <CardFields
        legend="Card"
        value={card}
        onChange={setCard}
        errors={
          sent
            ? {
                number: card.number ? undefined : 'Enter the number.',
                expiry: card.expiry ? undefined : 'Enter the date.',
                cvc: card.cvc ? undefined : 'Enter the code.',
              }
            : undefined
        }
      />
      <Button type="submit">Pay</Button>
    </form>
  );
}
