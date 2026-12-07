import { useState } from 'react';
import { AchievementCard, Button, Space, Text } from '../../components';
import styles from './AchievementsExample.module.css';

export default function AchievementsExample() {
  const [progress, setProgress] = useState(3);
  return (
    <Space direction="vertical" size="lg" className={styles.example}>
      <div className={styles.stack}>
        <AchievementCard
          achievement="welcome"
          unlocked
          subtitle="Welcome to the Hotel!"
          description="首次进入游戏并推开第一扇门。"
        />
        <AchievementCard
          achievement="outOfMyWay"
          unlocked={progress === 5}
          progress={progress}
          max={5}
          subtitle="I'm walkin' here!"
          description="成功躲过 Rush 的袭击。"
        />
        <AchievementCard
          achievement="rockBottom"
          eyebrow={null}
          subtitle="This is only the beginning..."
          description="完成酒店全部 100 扇门并逃离。"
        />
      </div>
      <Space size="sm" wrap>
        <Button
          size="sm"
          disabled={progress === 5}
          onClick={() => setProgress(value => Math.min(5, value + 1))}
        >
          推进演示进度
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setProgress(3)}>
          重置
        </Button>
      </Space>
      <Text as="output" aria-live="polite" variant="small" tone="accent">
        当前进度：{progress} / 5{progress === 5 ? '（已解锁）' : ''}
      </Text>
    </Space>
  );
}
