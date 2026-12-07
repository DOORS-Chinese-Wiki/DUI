import { useState } from 'react';
import {
  AchievementCard,
  Button,
  CurrencyDisplay,
  InventoryBar,
  ShopItemCard,
  Slider,
  Switch,
  type InventoryItem,
} from './components';
import { Documentation } from './docs/Documentation';
import { SoundProvider } from './sound/SoundProvider';
import styles from './docs/Documentation.module.css';

type SpecimenTab = 'achievement' | 'inventory' | 'shop' | 'controls';

const SPECIMEN_TABS: Array<{ id: SpecimenTab; label: string }> = [
  { id: 'achievement', label: '成就横幅' },
  { id: 'inventory', label: '物品栏' },
  { id: 'shop', label: '商店卡片' },
  { id: 'controls', label: '基础控件' },
];

const SPECIMEN_ITEMS: InventoryItem[] = [
  { id: 'lighter', icon: 'lighter', charge: 0.78 },
  { id: 'flashlight', icon: 'flashlight', charge: 0.45 },
  { id: 'crucifix', icon: 'crucifix' },
  { id: 'vitamins', icon: 'vitamins', count: 3 },
  { id: 'skeletonKey', icon: 'skeletonKey', count: 1, size: 'sm' },
];

function HeaderSoundControl({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={`${styles.headerToggle} ${enabled ? styles.headerToggleActive : ''}`}
      aria-pressed={enabled}
      onClick={onToggle}
    >
      <m3e-icon name={enabled ? 'volume_up' : 'volume_off'} aria-hidden="true" />
      <span>{enabled ? '音效开' : '音效关'}</span>
    </button>
  );
}

function SpecimenStage() {
  const [tab, setTab] = useState<SpecimenTab>('achievement');
  const [selectedId, setSelectedId] = useState<string | null>('lighter');
  const [progress, setProgress] = useState(3);
  const [hintsOn, setHintsOn] = useState(true);
  const [volume, setVolume] = useState(65);
  const [bought, setBought] = useState(false);

  return (
    <div className={styles.previewPanel}>
      <div className={styles.previewOutput}>
        {tab === 'achievement' && (
          <div className={styles.specimenStack}>
            <AchievementCard
              achievement="welcome"
              title="Welcome"
              subtitle="Welcome to the Hotel!"
              description="首次进入游戏并推开第一扇门。"
              unlocked
            />
            <AchievementCard
              achievement="outOfMyWay"
              title="Out Of My Way"
              subtitle="I'm walkin' here!"
              description="成功躲过 Rush 的袭击。"
              unlocked={progress >= 5}
              progress={progress}
              max={5}
            />
            <div className={styles.specimenInlineActions}>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setProgress((v) => (v >= 5 ? 0 : v + 1))}
              >
                {progress >= 5 ? '重置演示' : `推进进度 (${progress}/5)`}
              </Button>
            </div>
          </div>
        )}

        {tab === 'inventory' && (
          <div className={styles.specimenCenterStack}>
            <div className={styles.specimenCurrencyRow}>
              <CurrencyDisplay kind="knobs" value={1280} />
              <CurrencyDisplay kind="gold" value={450} />
              <CurrencyDisplay kind="revive" value={2} />
            </div>
            <InventoryBar
              items={SPECIMEN_ITEMS}
              value={selectedId}
              onValueChange={setSelectedId}
              aria-label="预览物品栏"
            />
          </div>
        )}

        {tab === 'shop' && (
          <div className={styles.specimenShopRow}>
            <ShopItemCard
              item="lighter"
              price={25}
              description="提供稳定照明，购买后切换为已拥有状态。"
              owned={bought}
              onPurchase={() => setBought(true)}
            />
            <ShopItemCard
              item="skeletonKey"
              price={200}
              description="用于开启特殊房间，演示售罄状态。"
              available={false}
            />
          </div>
        )}

        {tab === 'controls' && (
          <div className={styles.specimenControlsBox}>
            <Switch label="交互提示" checked={hintsOn} onCheckedChange={setHintsOn} />
            <Slider
              label="音乐音量"
              value={volume}
              min={0}
              max={100}
              step={5}
              onValueChange={setVolume}
            />
            <div className={styles.specimenInlineActions}>
              <Button variant="primary" size="sm">
                开始游戏
              </Button>
              <Button variant="secondary" size="sm">
                打开物品栏
              </Button>
              <Button variant="ghost" size="sm">
                取消
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.previewControls}>
        <div className={styles.previewTabs} role="group" aria-label="试一试示例切换">
          {SPECIMEN_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.previewTab} ${tab === item.id ? styles.previewTabActive : ''}`}
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function App() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  return (
    <SoundProvider enabled={soundEnabled}>
      <Documentation
        headerActions={
          <HeaderSoundControl
            enabled={soundEnabled}
            onToggle={() => setSoundEnabled((v) => !v)}
          />
        }
        specimen={<SpecimenStage />}
      />
    </SoundProvider>
  );
}

export default App;
