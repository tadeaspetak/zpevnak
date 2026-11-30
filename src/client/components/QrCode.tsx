import { Text, UnstyledButton } from '@mantine/core';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { encode } from 'uqr';
import { useI18n } from '../i18n/index.tsx';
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
 * A sharing dialog's QR code (D155): small, beside a line saying a tap opens it on a page of its
 * own, large enough to scan across a room or to print.
 */
export function QrLink({ link, to, name }: { link: string; to: string; name: string }) {
  const { t } = useI18n();
  return (
    <UnstyledButton component={Link} to={to} className={classes.link}>
      <div className={classes.small}>
        <QrCode value={link} label={t('qr.label', { name })} />
      </div>
      <Text size="sm" c="var(--brand-text)">
        {t('qr.open')}
      </Text>
    </UnstyledButton>
  );
}
