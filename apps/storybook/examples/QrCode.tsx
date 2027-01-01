// An address to scan with a phone. It is an entry of its own, which needs the `qr` package.

import { QrCode } from '@sckyzo/cosmos-react/qr';

export const PairPhone = () => (
  <QrCode value="https://example.com/pair/4821" label="Link that pairs a phone" size={160} />
);
