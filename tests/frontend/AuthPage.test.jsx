import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SessionProvider } from '../../src/context/SessionProvider';
import { AuthPage } from '../../src/pages/AuthPage';
import { getDemoAccounts } from '../../src/services/sessionService';

beforeAll(() => {
  const storage = new Map();
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      clear: () => storage.clear(),
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key),
    },
  });
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: () => ({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

function renderAuthPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <SessionProvider>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/app/dashboard" element={<h1>Dashboard</h1>} />
        </Routes>
      </SessionProvider>
    </MemoryRouter>,
  );
}

describe('AuthPage', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('switches to account creation and clearly reports unavailable registration', async () => {
    const user = userEvent.setup();
    renderAuthPage();

    await user.click(screen.getByRole('button', { name: 'Create one' }));
    expect(await screen.findByRole('heading', { name: 'Create Account' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Full Name'), 'Alex Rivera');
    await user.type(screen.getByLabelText('Work Email'), 'alex@example.com');
    await user.type(screen.getByLabelText('Password', { selector: '#registerPassword' }), 'password123');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Account creation is unavailable in this demo');
  });

  it('signs in with a selected demo account', async () => {
    const user = userEvent.setup();
    const account = getDemoAccounts()[0];
    renderAuthPage();

    await user.click(screen.getByRole('button', { name: new RegExp(account.name) }));
    await user.click(screen.getByRole('button', { name: 'Sign In', exact: true }));

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });
});
