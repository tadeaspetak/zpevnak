import { useI18n } from '../i18n/index.tsx';
import classes from './KeyPick.module.css';

/**
 * A song's key inside the pick from the app's icon (D172): what a player wants to know before
 * opening it, and the icon's one way back into the app. Named in full to a screen reader.
 */
export function KeyPick({ songKey }: { songKey: string }) {
  const { t } = useI18n();
  return (
    <span
      className={classes.pick}
      role="img"
      aria-label={t('song.keyGroup', { key: songKey })}
    >
      <svg viewBox="104 86 304 346" aria-hidden="true" className={classes.shape}>
        <path d="M256 92c-88 0-146 38-146 98 0 84 86 196 146 236 60-40 146-152 146-236 0-60-58-98-146-98z" />
      </svg>
      <span className={classes.key} aria-hidden="true">
        {songKey}
      </span>
    </span>
  );
}
