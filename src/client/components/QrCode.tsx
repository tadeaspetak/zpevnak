import { IconQrcode } from '@tabler/icons-react';
import { useMemo } from 'react';
import { encode } from 'uqr';
import { useI18n } from '../i18n/index.tsx';
import { IconButton } from './IconButton.tsx';
import classes from './QrCode.module.css';

/**
 * A link as a QR code (D155): dark squares on white in light and dark mode alike, as scanners
 * read best, with a quiet border of two squares. It fills its container's width.
 */
export function QrCode({ value, label }: { value: string; label: string }) {
  const { size, path } = useMemo(() => {
    const qr = encode(value, { ecc: 'M', border: 2 });
    let d = '';
    qr.data.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) {
          d += `M${x} ${y}h1v1h-1z`;
        }
      }),
    );
    return { size: qr.size, path: d };
  }, [value]);
  return (
    <svg
      className={classes.qr}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}

/**
 * A sharing dialog's way to the link's QR code (D155): a button beside "copy" in its field, to
 * the code's own page. The dialog stays small; the page is a tap away, and back is one more.
 */
export function QrButton({ to }: { to: string }) {
  const { t } = useI18n();
  return (
    <IconButton label={t('qr.title')} to={to}>
      <IconQrcode size={18} />
    </IconButton>
  );
}
