import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import FormMessage from '../FormMessage/FormMessage';
import Label from '../Label/Label';
import './multi-select.css';

export interface MultiSelectOption {
  id: string;
  label: string;
}

type MultiSelectProps = {
  label?: string;
  message?: ReactNode;
  name?: string;
  options: MultiSelectOption[];
  selectedIds: string[];
  placeholder?: string;
  onChange: (selectedIds: string[]) => void;
  onCreate?: (label: string) => void;
  disabled?: boolean;
};

function MultiSelect({
  label,
  message,
  name,
  options,
  selectedIds,
  placeholder = 'Search options...',
  onChange,
  onCreate,
  disabled = false
}: MultiSelectProps) {
  const inputId = useId();
  const listId = `${inputId}-options`;
  const messageId = `${inputId}-message`;
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const trimmedQuery = query.trim();
  const selectedOptions = selectedIds
    .map((id) => options.find((option) => option.id === id))
    .filter((option): option is MultiSelectOption => option != null);
  const availableOptions = options.filter(
    (option) =>
      !selectedIds.includes(option.id) && option.label.toLocaleLowerCase().includes(trimmedQuery.toLocaleLowerCase())
  );
  const canCreate =
    onCreate != null &&
    trimmedQuery.length > 0 &&
    !options.some((option) => option.label.toLocaleLowerCase() === trimmedQuery.toLocaleLowerCase());
  const actionCount = availableOptions.length + (canCreate ? 1 : 0);

  const selectOption = (option: MultiSelectOption) => {
    onChange([...selectedIds, option.id]);
    setQuery('');
    setActiveIndex(0);
  };

  const removeOption = (optionId: string) => {
    onChange(selectedIds.filter((selectedId) => selectedId !== optionId));
  };

  const createOption = () => {
    if (onCreate == null || !canCreate) {
      return;
    }

    onCreate(trimmedQuery);
    setQuery('');
    setActiveIndex(0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((currentIndex) => (actionCount === 0 ? 0 : (currentIndex + 1) % actionCount));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((currentIndex) => (actionCount === 0 ? 0 : (currentIndex - 1 + actionCount) % actionCount));
    } else if (event.key === 'Enter' && isOpen) {
      event.preventDefault();
      const option = availableOptions[activeIndex];
      if (option != null) {
        selectOption(option);
      } else if (canCreate && activeIndex === availableOptions.length) {
        createOption();
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    } else if (event.key === 'Backspace' && query.length === 0 && selectedIds.length > 0) {
      onChange(selectedIds.slice(0, -1));
    }
  };

  return (
    <div className="multi-select-field">
      <Label htmlFor={inputId} label={label}>
        <div
          className="multi-select-control"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsOpen(false);
            }
          }}
        >
          <div className="multi-select-selected">
            {selectedOptions.map((option) => (
              <span className="multi-select-chip" key={option.id}>
                <span>{option.label}</span>
                <button
                  className="multi-select-chip-remove"
                  type="button"
                  aria-label={`Remove ${option.label}`}
                  disabled={disabled}
                  onClick={() => removeOption(option.id)}
                >
                  ×
                </button>
                {name != null && <input type="hidden" name={name} value={option.id} />}
              </span>
            ))}
            <input
              id={inputId}
              className="multi-select-input"
              type="text"
              role="combobox"
              value={query}
              placeholder={selectedOptions.length === 0 ? placeholder : ''}
              disabled={disabled}
              aria-autocomplete="list"
              aria-controls={listId}
              aria-expanded={isOpen}
              aria-describedby={message != null ? messageId : undefined}
              aria-activedescendant={isOpen && actionCount > 0 ? `${listId}-${activeIndex}` : undefined}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
            />
          </div>

          {isOpen && actionCount > 0 && (
            <ul id={listId} className="multi-select-options" role="listbox" aria-label={label}>
              {availableOptions.map((option, index) => (
                <li key={option.id} role="none">
                  <button
                    id={`${listId}-${index}`}
                    className="multi-select-option"
                    type="button"
                    role="option"
                    aria-selected="false"
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectOption(option)}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
              {canCreate && (
                <li role="none">
                  <button
                    id={`${listId}-${availableOptions.length}`}
                    className="multi-select-option multi-select-create"
                    type="button"
                    role="option"
                    aria-selected="false"
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={createOption}
                  >
                    Create "{trimmedQuery}"
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      </Label>
      {message != null && message !== '' && (
        <div id={messageId}>
          <FormMessage>{message}</FormMessage>
        </div>
      )}
    </div>
  );
}

export default MultiSelect;
