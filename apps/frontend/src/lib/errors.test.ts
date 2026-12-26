import { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './errors';

const axiosError = (data: unknown) =>
  new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status: 400,
    statusText: 'Bad Request',
    data,
    headers: {},
    config: {} as never,
  });

describe('getErrorMessage', () => {
  it('uses the API message string', () => {
    expect(getErrorMessage(axiosError({ message: 'Daily limit reached' }), 'fallback')).toBe(
      'Daily limit reached',
    );
  });

  it('joins validation message arrays', () => {
    expect(
      getErrorMessage(
        axiosError({ message: ['email must be an email', 'password too short'] }),
        'fallback',
      ),
    ).toBe('email must be an email, password too short');
  });

  it('falls back to a plain Error message, then to the default', () => {
    expect(getErrorMessage(new Error('boom'), 'fallback')).toBe('boom');
    expect(getErrorMessage('weird', 'fallback')).toBe('fallback');
    expect(getErrorMessage(axiosError({}), 'fallback')).toBe('Request failed');
  });
});
