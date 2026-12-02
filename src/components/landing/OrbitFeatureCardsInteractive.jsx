import { useState } from 'react';
import { ArrowUpRight, CalendarDays, LayoutGrid, UsersRound } from 'lucide-react';

const cards = [
  { title: 'Reserve with ease', text: 'Make every room, desk, and shared space simple to find.', icon: CalendarDays, tone: 'mint' },
  { title: 'See the whole flow', text: 'One calm view for the places and people behind the work.', icon: LayoutGrid, tone: 'cream' },
  { title: 'Work in sync', text: 'Keep teams connected without adding more noise.', icon: UsersRound, tone: 'blue' },
];

export function OrbitFeatureCardsInteractive() {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <section id="capabilities" className="sf-orbit-section" aria-labelledby="capabilities-title">
      <div className="sf-orbit-intro">
        <span className="sf-eyebrow">A better way to work</span>
        <h2 id="capabilities-title">Everything in its right place.</h2>
        <p>SpaceFlow brings your workspace into focus, so the day can move with less friction.</p>
        <button
          type="button"
          className="sf-orbit-toggle"
          onClick={() => setIsPressed((value) => !value)}
          aria-pressed={isPressed}
        >
          {isPressed ? 'Resume orbit' : 'Pause orbit'} <ArrowUpRight aria-hidden="true" />
        </button>
      </div>
      <div className={`sf-orbit-stage${isPressed ? ' is-paused' : ''}`}>
        <div className="sf-orbit-ring" aria-hidden="true" />
        {cards.map(({ title, text, icon: Icon, tone }, index) => (
          <article key={title} className={`sf-orbit-card sf-orbit-card-${index + 1} sf-orbit-card-${tone}`}>
            <span className="sf-orbit-icon"><Icon aria-hidden="true" /></span>
            <span className="sf-orbit-index">0{index + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
