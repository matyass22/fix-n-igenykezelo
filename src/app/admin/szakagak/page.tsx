import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/dal';
import { getCategories } from '@/lib/categories';
import { PageHeader } from '@/components/ui/PageHeader';
import { CategoryContentForm } from './CategoryContentForm';

export const metadata: Metadata = {
  title: 'Szakágak',
};

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await getCategories();

  return (
    <>
      <PageHeader
        title="Szakágak"
        description="A főoldalon megjelenő szakágak neve, leírása, munkalistája és sorrendje. A név az árkalkulátorban és az árlistában is megjelenik."
      />
      <div className="grid gap-6">
        {categories.map((content) => (
          <CategoryContentForm key={content.category} content={content} />
        ))}
      </div>
    </>
  );
}
