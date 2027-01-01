// A whole form: text fields, a select and a switch, checked when it is sent. `ErrorSummary` lists
// what is missing and links each field, and the first one takes the focus.

import { useState, type FormEvent } from 'react';
import {
  Card,
  ErrorSummary,
  FormFooter,
  Input,
  Select,
  Textarea,
  Toggle,
} from '@sckyzo/cosmos-react';

type Host = { name: string; site: string; notes: string; alerts: boolean };

const SITES = [
  { value: 'paris', label: 'Paris' },
  { value: 'lyon', label: 'Lyon' },
];

const errorsOf = ({ name, site }: Host) => ({
  ...(name.trim() === '' && { name: 'Enter a name.' }),
  ...(site === '' && { site: 'Pick a site.' }),
});

export function HostForm({ save }: { save?: (host: Host) => Promise<void> }) {
  const [host, setHost] = useState<Host>({ name: '', site: '', notes: '', alerts: true });
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);

  const errors: { name?: string; site?: string } = sent ? errorsOf(host) : {};
  const change = (next: Partial<Host>) => setHost((current) => ({ ...current, ...next }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
    const [first] = Object.keys(errorsOf(host));
    if (first) {
      document.getElementById(`host-${first}`)?.focus();
      return;
    }
    setSaving(true);
    await save?.(host).finally(() => setSaving(false));
  };

  return (
    <Card>
      <form onSubmit={submit} noValidate className="space-y-4">
        <ErrorSummary
          errors={[
            ...(errors.name ? [{ field: 'host-name', label: 'Name' }] : []),
            ...(errors.site ? [{ field: 'host-site', label: 'Site' }] : []),
          ]}
        />
        <Input
          id="host-name"
          label="Name"
          required
          value={host.name}
          error={errors.name}
          onChange={(event) => change({ name: event.target.value })}
        />
        <Select
          id="host-site"
          label="Site"
          required
          placeholder="Pick a site"
          options={SITES}
          value={host.site}
          error={errors.site}
          onChange={(event) => change({ site: event.target.value })}
        />
        <Textarea
          label="Notes"
          value={host.notes}
          onChange={(event) => change({ notes: event.target.value })}
        />
        <Toggle
          label="Send alerts"
          checked={host.alerts}
          onChange={(alerts) => change({ alerts })}
        />
        <FormFooter submitting={saving} onCancel={() => history.back()} />
      </form>
    </Card>
  );
}
