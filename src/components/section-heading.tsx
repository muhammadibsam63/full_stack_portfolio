import type { ReactNode } from 'react';

export function SectionHeading({
  eyebrow,
  title,
  lede,
  action,
  align = 'left',
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
}) {
  return (
    <header
      className={`flex flex-col gap-4 ${align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}
    >
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="display-2 mt-3">{title}</h2>
        {lede && <p className="lede mt-4">{lede}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
