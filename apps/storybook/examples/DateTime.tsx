// A date in the language and the time zone of the reader, or the ones you give.

import { Clock, DateTime } from '@sckyzo/cosmos-react';

export const BackupDates = () => (
  <dl>
    <dt>Last backup</dt>
    <dd>
      <DateTime value="2027-01-01T02:30:00Z" format="datetime" timeZone="Europe/Paris" showZone />
    </dd>
    <dt>Next one</dt>
    <dd>
      <DateTime value="2027-01-02T02:30:00Z" format={{ weekday: 'long', hour: 'numeric' }} />
    </dd>
    <dt>Now in Tokyo</dt>
    <dd>
      <Clock timeZone="Asia/Tokyo" />
    </dd>
  </dl>
);
