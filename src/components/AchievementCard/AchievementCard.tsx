import clsx from 'clsx';
import { useId, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { doorsAchievementAssets, type DoorsAchievementName } from './assets';
import styles from './AchievementCard.module.css';

export interface AchievementCardProps {
  achievement: DoorsAchievementName;
  title?: string;
  subtitle?: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  unlocked?: boolean;
  progress?: number;
  max?: number;
  className?: string;
}

export function AchievementCard({
  achievement,
  title = doorsAchievementAssets[achievement].label,
  subtitle,
  description,
  eyebrow,
  unlocked = false,
  progress,
  max = 1,
  className,
}: AchievementCardProps) {
  const id = useId();
  const total = Number.isFinite(max) && max > 0 ? max : 1;
  const current = Number.isFinite(progress) ? Math.min(total, Math.max(0, progress!)) : 0;
  const topLabel = eyebrow === undefined ? (unlocked ? 'UNLOCKED ACHIEVEMENT' : 'LOCKED ACHIEVEMENT') : eyebrow;

  return (
    <section
      aria-label={title}
      className={clsx(styles.wrapper, unlocked ? styles.unlocked : styles.locked, className)}
    >
      {topLabel ? <div className={styles.eyebrow}>{topLabel}</div> : null}
      <div className={styles.banner}>
        <div className={styles.badgeFrame}>
          <Icon
            src={doorsAchievementAssets[achievement].src}
            size={64}
            mask={false}
            className={styles.artwork}
          />
        </div>
        <div className={styles.details}>
          <h3 className={styles.title}>{title}</h3>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
          {description ? <p className={styles.description}>{description}</p> : null}
          {progress !== undefined ? (
            <div className={styles.progressBlock}>
              <label id={id} className={styles.progressLabel}>
                <span className="sr-only">{title} 进度：</span>
                {current} / {total}
              </label>
              <progress aria-labelledby={id} value={current} max={total} className={styles.progress} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
