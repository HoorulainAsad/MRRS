import { cleanup, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { GuideCharacter } from '../../src/components/assistant/GuideCharacter';
import { SECTION_KNOWLEDGE } from '../../src/components/assistant/guideWalkthroughs';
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

function renderGuide(extraContent = null) {
  return render(
    <MemoryRouter initialEntries={['/app/dashboard']}>
      <SessionProvider>
        {extraContent}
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

  it('provides page-level walkthrough steps for every dashboard section', () => {
    expect(SECTION_KNOWLEDGE.length).toBeGreaterThan(0);
    for (const section of SECTION_KNOWLEDGE) {
      expect(section.tourSteps.length).toBeGreaterThan(1);
      for (const step of section.tourSteps) {
        expect(step.targetId).toBeTruthy();
        expect(step.route).toBe(section.path);
      }
    }
  });

  it('scrolls a target into view and moves the guide beside it', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    const target = <div data-guide-id="nav-/app/dashboard" ref={(element) => {
      if (element) {
        element.getBoundingClientRect = () => ({
          top: 20,
          left: 40,
          right: 140,
          bottom: 60,
          width: 100,
          height: 40,
        });
        element.scrollIntoView = scrollIntoView;
      }
    }} />;
    renderGuide(target);

    await user.click(screen.getByRole('button', { name: /Explore dashboard features/i }));
    await user.click(screen.getAllByRole('button', { name: 'Tour', exact: true })[0]);

    expect(await screen.findByText('Step 1 of 5')).toBeInTheDocument();
    expect(await screen.findByLabelText('SpaceFlow workspace guide')).toHaveClass('fixed');
    expect(screen.getByLabelText('SpaceFlow workspace guide')).toHaveAttribute(
      'data-guide-placement',
      'right',
    );
    expect(scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({ block: 'center', inline: 'center' }),
    );
  });

  it('travels beside and spotlights the exact reservation navigation target', async () => {
    const user = userEvent.setup();
    const workspaceAdmin = getDemoAccounts().find((account) => account.role !== 'Platform Super Admin');
    window.localStorage.setItem('smart-workspace.demo-user', workspaceAdmin.id);
    const targetRect = {
      top: 300,
      left: 900,
      right: 1010,
      bottom: 340,
      width: 110,
      height: 40,
    };
    const target = (
      <button
        type="button"
        data-guide-id="nav-/app/reservations"
        ref={(element) => {
          if (element) element.getBoundingClientRect = () => targetRect;
        }}
      >
        Reservations link
      </button>
    );
    renderGuide(target);

    await user.click(screen.getByRole('button', { name: /Explore dashboard features/i }));
    const reservationCard = screen.getByText('Reservations').parentElement;
    await user.click(within(reservationCard).getByRole('button', { name: 'Tour' }));

    expect(await screen.findByText('Step 1 of 4')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText('SpaceFlow workspace guide')).toHaveAttribute(
        'data-guide-placement',
        'left',
      );
      expect(document.querySelector('[data-guide-highlight]')).toHaveStyle({
        left: '896px',
        top: '296px',
      });
    });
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
