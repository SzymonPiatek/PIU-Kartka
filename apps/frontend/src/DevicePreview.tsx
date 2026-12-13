import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type Device = 'laptop' | 'tablet' | 'mobile';

export const DEVICES: Record<Device, { label: string; width: number; height: number; bezel: number }> = {
  laptop: { label: 'Laptop', width: 1280, height: 800, bezel: 14 },
  tablet: { label: 'Tablet', width: 768, height: 1024, bezel: 20 },
  mobile: { label: 'Telefon', width: 390, height: 844, bezel: 12 },
};

const LAPTOP_BASE = 26;

/** Urządzenie w skali dopasowanej do dostępnego miejsca; ekran ma prawdziwą szerokość urządzenia. */
export function DeviceFrame({ device, children }: { device: Device; children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const d = DEVICES[device];
  const frameW = d.width + d.bezel * 2;
  const frameH = d.height + d.bezel * 2 + (device === 'laptop' ? LAPTOP_BASE : 0);
  const outerW = device === 'laptop' ? frameW + 40 : frameW;

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      setScale(Math.min(1, width / outerW, height / frameH));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [outerW, frameH]);

  return (
    <div className="stage" ref={stageRef}>
      <div className="device-sizer" style={{ width: outerW * scale, height: frameH * scale }}>
        <div
          className={`device device-${device}`}
          style={{ width: outerW, height: frameH, transform: `scale(${scale})` }}
        >
          <div className="device-body" style={{ width: frameW, height: d.height + d.bezel * 2, padding: d.bezel }}>
            <div className="screen" style={{ width: d.width, height: d.height }}>
              {children}
            </div>
          </div>
          {device === 'laptop' && <div className="laptop-base" />}
        </div>
      </div>
    </div>
  );
}

/** Mail w iframe o wysokości dokładnie takiej jak treść; kliknięcie w link `#open-card` wywołuje onOpenCard. */
export function EmailFrame({ html, onOpenCard }: { html: string; onOpenCard?: () => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(0);
  const onOpenRef = useRef(onOpenCard);
  onOpenRef.current = onOpenCard;
  const observerRef = useRef<ResizeObserver | null>(null);

  function onLoad() {
    const doc = ref.current?.contentDocument;
    if (!doc) return;
    // Wysokość body, nie scrollHeight dokumentu: ten nigdy nie spada poniżej wysokości iframe.
    const measure = () => setHeight(Math.ceil(doc.body.getBoundingClientRect().height));
    measure();
    observerRef.current?.disconnect();
    observerRef.current = new ResizeObserver(measure);
    observerRef.current.observe(doc.body);

    doc.addEventListener('click', (e) => {
      const link = (e.target as Element).closest('a');
      if (!link) return;
      e.preventDefault();
      if (link.getAttribute('href') === '#open-card') onOpenRef.current?.();
    });
  }

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return (
    <iframe
      ref={ref}
      title="Treść maila"
      className="email-frame"
      srcDoc={html}
      // allow-same-origin bez allow-scripts: mail nie uruchomi skryptów, a my możemy zmierzyć wysokość.
      sandbox="allow-same-origin"
      style={{ height }}
      onLoad={onLoad}
    />
  );
}

export function MailClient(props: {
  device: Device;
  subject: string;
  fromName: string;
  fromAddress: string | null;
  to: string;
  children: ReactNode;
}) {
  const initial = props.fromName.trim().charAt(0).toUpperCase() || 'P';
  const header = (
    <div className="mail-header">
      <h2 className="mail-subject">{props.subject}</h2>
      <div className="mail-meta">
        <span className="avatar" aria-hidden>
          {initial}
        </span>
        <div className="mail-from">
          <strong>{props.fromName}</strong>
          {props.fromAddress && props.device !== 'mobile' && <span> &lt;{props.fromAddress}&gt;</span>}
          <div className="mail-to">do: {props.to || 'odbiorca'}</div>
        </div>
        <span className="mail-time">teraz</span>
      </div>
    </div>
  );

  if (props.device === 'mobile') {
    return (
      <div className="mail mail-mobile">
        <div className="statusbar">
          <span>9:41</span>
          <span>●●● 5G ▮</span>
        </div>
        <div className="mail-toolbar">‹ Odebrane</div>
        <div className="mail-scroll">
          {header}
          {props.children}
        </div>
      </div>
    );
  }

  return (
    <div className={`mail mail-${props.device}`}>
      {props.device === 'laptop' && (
        <aside className="mail-sidebar">
          <div className="compose-btn">✎ Napisz</div>
          <div className="folder active">Odebrane</div>
          <div className="folder">Oznaczone</div>
          <div className="folder">Wysłane</div>
          <div className="folder">Kosz</div>
        </aside>
      )}
      <div className="mail-scroll">
        {props.device === 'tablet' && <div className="mail-toolbar">‹ Odebrane</div>}
        {header}
        {props.children}
      </div>
    </div>
  );
}

export function BrowserChrome({ device, url, children }: { device: Device; url: string; children: ReactNode }) {
  return (
    <div className={`browser browser-${device}`}>
      {device === 'mobile' && (
        <div className="statusbar">
          <span>9:41</span>
          <span>●●● 5G ▮</span>
        </div>
      )}
      <div className="browser-bar">
        {device === 'laptop' && <span className="dots" aria-hidden>● ● ●</span>}
        <span className="url">🔒 {url}</span>
      </div>
      <div className="browser-page">{children}</div>
    </div>
  );
}
