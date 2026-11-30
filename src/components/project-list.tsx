import { useLocale } from 'next-intl';
import { GroupedList, GroupedListItem } from '@/components/grouped-list';
import type { Project } from '@/lib/data';
import { projectLine } from '@/lib/project-line';

/** Projects as compact rows: Home's overview. The Projects page shows them as tiles with diagrams. */
export function ProjectList({ projects }: { projects: Project[] }) {
  const locale = useLocale();

  return (
    <GroupedList>
      {projects.map((project) => (
        <GroupedListItem
          key={project.slug}
          title={<span className="text-headline">{project.title}</span>}
          subtitle={projectLine(project)}
          href={`/${locale}/projects/${project.slug}`}
        />
      ))}
    </GroupedList>
  );
}
