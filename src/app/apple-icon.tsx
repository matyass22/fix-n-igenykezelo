import { brandIcon } from '@/components/ui/brandIcon';

// A sarkokat az iOS maga kerekíti
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return brandIcon(size, 132);
}
