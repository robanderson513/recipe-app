import { describe, expect, it } from 'vitest';
import { parseForm, text, textList } from './parseForm';

describe('parseForm', () => {
  const schema = {
    title: text((value) => Boolean(value.trim())),
    description: text(),
    tags: textList((values) => values.length > 0)
  };

  function createFormData() {
    const formData = new FormData();
    formData.append('title', 'Recipe');
    formData.append('description', '');
    formData.append('tags', 'quick');
    formData.append('tags', 'vegetarian');
    return formData;
  }

  it('returns typed text fields and repeated values, including empty text', () => {
    expect(parseForm(createFormData(), schema)).toEqual({
      ok: true,
      data: { title: 'Recipe', description: '', tags: ['quick', 'vegetarian'] }
    });
  });

  it('returns the common error for missing fields, files, and failed validation', () => {
    const missing = createFormData();
    missing.delete('description');
    const file = createFormData();
    file.append('tags', new File(['content'], 'tag.txt'));
    const invalidText = createFormData();
    invalidText.set('title', '  ');
    const invalidList = createFormData();
    invalidList.delete('tags');

    for (const formData of [missing, file, invalidText, invalidList]) {
      expect(parseForm(formData, schema)).toEqual({ ok: false, error: 'Please check the form and try again.' });
    }
  });
});
