import { clsx } from 'clsx';
import { Search } from 'lucide-react';
import type { Ref } from 'react';
import { useFieldA11y, type FieldA11yProps } from './fieldA11y';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import type { DataAttributes } from '../ui/dataAttributes';
import {
  FIELD_HEIGHT,
  FIELD_ICON_START,
  FIELD_ICON_SIZE,
  FIELD_PAD_START_ICON,
  FIELD_PAD_END,
  FIELD_PLACEHOLDER,
  FIELD_PLAINTEXT,
  fieldClass,
  type FieldSize,
} from './fieldRecipe';
import { SEARCH_INPUT_LABELS, type SearchInputLabels } from './labels';

export type SearchInputProps = FieldA11yProps &
  DataAttributes & {
    /** Name of the input in the form it is submitted with. Not submitted when omitted. */
    name?: string;
    /** Text, when controlled. */
    value?: string;
    /** Initial text, when uncontrolled. Default empty. */
    defaultValue?: string;
    /** Called with the text each time it changes. */
    onChange?: (v: string) => void;
    /** What the field asks for. Default `labels.placeholder`, "Search…". */
    placeholder?: string;
    /** The texts it writes, over `LabelsProvider`'s `searchInput` and the English defaults. */
    labels?: Partial<SearchInputLabels>;
    /** Height and text size, aligned on Button's. Default `md`. */
    size?: FieldSize;
    /** Sets `aria-required` on the input. It has no label of its own to carry an asterisk. */
    required?: boolean;
    className?: string;
    /** Ref to the text `<input>`. `data-*` attributes land on the same element. */
    ref?: Ref<HTMLInputElement>;
  };

export const SearchInput = ({
  value: valueProp,
  defaultValue = '',
  onChange,
  placeholder,
  labels: ownLabels,
  size = 'md',
  required,
  className,
  name,
  ref,
  ...rest
}: SearchInputProps) => {
  const labels = useLabels('searchInput', SEARCH_INPUT_LABELS, ownLabels);
  const fieldA11y = useFieldA11y(rest);
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'SearchInput.value',
  });
  return (
    <div
      className={clsx('relative inline-flex w-full items-center', FIELD_HEIGHT[size], className)}
    >
      <Search
        aria-hidden
        className={clsx(
          'pointer-events-none absolute text-gray-400',
          FIELD_ICON_START[size],
          FIELD_ICON_SIZE[size]
        )}
      />
      <input
        ref={ref}
        type="text"
        name={name}
        {...rest}
        {...fieldA11y}
        aria-required={required || undefined}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder ?? labels.placeholder}
        className={clsx(
          'h-full w-full',
          fieldClass({ size, fixedHeight: false }),
          FIELD_PLACEHOLDER,
          FIELD_PLAINTEXT,
          FIELD_PAD_START_ICON[size],
          FIELD_PAD_END[size]
        )}
      />
    </div>
  );
};
