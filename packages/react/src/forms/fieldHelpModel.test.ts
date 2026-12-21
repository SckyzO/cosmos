import { describe, expect, it } from 'vitest';
import { fieldHelp } from './fieldHelpModel';

describe('fieldHelp', () => {
  it('says nothing for a field with neither a description nor a message', () => {
    expect(fieldHelp('email', {})).toEqual({ describedBy: [] });
  });

  it('describes the field with its description alone', () => {
    expect(fieldHelp('email', { description: 'We never share it.' })).toEqual({
      descriptionId: 'email-desc',
      describedBy: ['email-desc'],
    });
  });

  it('keeps the description and puts the error after it', () => {
    expect(fieldHelp('email', { description: 'We never share it.', error: 'Required.' })).toEqual({
      descriptionId: 'email-desc',
      messageId: 'email-msg',
      message: 'Required.',
      tone: 'error',
      describedBy: ['email-desc', 'email-msg'],
    });
  });

  it('keeps the description and puts the success message after it', () => {
    expect(fieldHelp('user', { description: 'Lowercase.', success: 'Available.' })).toEqual({
      descriptionId: 'user-desc',
      messageId: 'user-msg',
      message: 'Available.',
      tone: 'success',
      describedBy: ['user-desc', 'user-msg'],
    });
  });

  it('shows the error over the success message', () => {
    expect(fieldHelp('user', { error: 'Taken.', success: 'Available.' })).toEqual({
      messageId: 'user-msg',
      message: 'Taken.',
      tone: 'error',
      describedBy: ['user-msg'],
    });
  });

  it('counts an empty string as nothing', () => {
    expect(fieldHelp('email', { description: '', error: '', success: '' })).toEqual({
      describedBy: [],
    });
  });
});
