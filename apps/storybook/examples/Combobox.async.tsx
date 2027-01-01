// The options come from an API: the field waits for them, then searches them as you type. It
// searches the options it holds, so give it the whole list.

import { useEffect, useState } from 'react';
import { Combobox, type ComboboxOption } from '@sckyzo/cosmos-react';

const fetchProjects = async (): Promise<ComboboxOption[]> => {
  const response = await fetch('/api/projects');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const projects: { id: string; name: string }[] = await response.json();
  return projects.map(({ id, name }) => ({ value: id, label: name }));
};

export function ProjectField({ load = fetchProjects }: { load?: typeof fetchProjects }) {
  const [options, setOptions] = useState<ComboboxOption[]>();
  const [failed, setFailed] = useState(false);
  const [project, setProject] = useState('');

  useEffect(() => {
    let current = true;
    load().then(
      (list) => current && setOptions(list),
      () => current && setFailed(true)
    );
    return () => {
      current = false;
    };
  }, [load]);

  return (
    <Combobox
      label="Project"
      placeholder={options || failed ? 'Search a project' : 'Loading…'}
      options={options ?? []}
      disabled={!options}
      error={failed ? 'The projects could not be loaded.' : undefined}
      value={project}
      onChange={setProject}
    />
  );
}
