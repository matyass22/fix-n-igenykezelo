import { brandIcon } from '@/components/ui/brandIcon';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return brandIcon(size, 24, 6);
}
