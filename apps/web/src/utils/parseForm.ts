type FieldParser<T> = (values: FormDataEntryValue[]) => T | undefined;
type FormSchema = Record<string, FieldParser<string | string[]>>;
type FormValues<T extends FormSchema> = {
  [K in keyof T]: Exclude<ReturnType<T[K]>, undefined>;
};

const INVALID_FORM_MESSAGE = 'Please check the form and try again.';

export function text(validate?: (value: string) => boolean): FieldParser<string> {
  return (values) => {
    const value = values[0];
    return typeof value === 'string' && (!validate || validate(value)) ? value : undefined;
  };
}

export function textList(validate?: (values: string[]) => boolean): FieldParser<string[]> {
  return (values) => {
    if (!values.every((value) => typeof value === 'string') || (validate && !validate(values))) {
      return undefined;
    }

    return values;
  };
}

export function parseForm<T extends FormSchema>(
  formData: FormData,
  schema: T
): { ok: true; data: FormValues<T> } | { ok: false; error: string } {
  const entries: [string, string | string[]][] = [];

  for (const [name, parse] of Object.entries(schema)) {
    const value = parse(formData.getAll(name));
    if (value === undefined) {
      return { ok: false, error: INVALID_FORM_MESSAGE };
    }

    entries.push([name, value]);
  }

  return { ok: true, data: Object.fromEntries(entries) as FormValues<T> };
}
