import type { ReactNode } from 'react';

/** Shows the desktop design from 768 px up and the phone design below it. */
export default function Responsive({ desktop, phone }: { desktop: ReactNode; phone: ReactNode }) {
  return (
    <>
      <div className="view-desktop">{desktop}</div>
      <div className="view-phone">{phone}</div>
    </>
  );
}
