import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { GuideCharacter } from '../../src/components/assistant/GuideCharacter';
import { SessionProvider } from '../../src/context/SessionProvider';
import { getDemoAccounts } from '../../src/services/sessionService';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

function renderGuide() {
  return render(
    <MemoryRouter initialEntries={['/app/dashboard']}>
      <SessionProvider>
        <GuideCharacter />
      </SessionProvider>
    </MemoryRouter>,
  );
}

describe('GuideCharacter', () => {
  afterEach(cleanup);

  beforeEach(() => {
    window.localStorage.clear();
    const superAdmin = getDemoAccounts().find((account) => account.role === 'Platform Super Admin');
    window.localStorage.setItem('smart-workspace.demo-user', superAdmin.id);
  });

  it('shows the welcoming greeting with simple options and answers current questions without repeating old tours', async () => {
    const user = userEvent.setup();
    renderGuide();

    expect(screen.getByText('Hi! Welcome to SpaceFlow. How can I help you today?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Need help with something\?/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Explore dashboard features/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Take me to a section/i })).toBeInTheDocument();

    const input = screen.getByLabelText('Ask SpaceFlow guide a question');
    await user.type(input, 'What are Audit Logs?');
    await user.click(screen.getByRole('button', { name: 'Send question' }));

    expect(await screen.findByText(/security notebook for SpaceFlow/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tour Audit Logs/i })).toBeInTheDocument();

    // Ask a different question next and confirm it responds to the new topic, not Audit Logs
    await user.type(screen.getByLabelText('Ask SpaceFlow guide a question'), 'Where is Reports?');
    await user.click(screen.getByRole('button', { name: 'Send question' }));

    expect(await screen.findByText(/Reports & Analytics turns workspace activity/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Tour Audit Logs/i })).not.toBeInTheDocument();
  });
});
