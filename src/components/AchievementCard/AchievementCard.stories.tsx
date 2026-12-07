import type { Meta, StoryObj } from '@storybook/react-vite';
import { AchievementCard } from '.';
const meta = {
  title: 'P1/Data/AchievementCard', component: AchievementCard,
  args: { achievement: 'welcome', unlocked: true, subtitle: 'Welcome to the Hotel!', description: '首次进入游戏并推开第一扇门。' },
  tags: ['autodocs'], parameters: { layout: 'centered' },
  decorators: [(Story) => <div style={{ width: 'min(32rem, 92vw)' }}><Story /></div>],
} satisfies Meta<typeof AchievementCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Locked: Story = { args: { achievement: 'rockBottom', unlocked: false, subtitle: 'This is only the beginning...', description: '完成酒店全部 100 扇门。' } };
export const Progress: Story = { args: { achievement: 'outOfMyWay', unlocked: false, progress: 3, max: 5, subtitle: "I'm walkin' here!", description: '成功躲过 Rush 的袭击。' } };
