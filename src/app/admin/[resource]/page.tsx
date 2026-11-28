import { notFound } from 'next/navigation';
import { RESOURCES, getResource } from '@/lib/resources';
import { all } from '@/lib/db';
import { ResourceManager } from '@/components/admin/resource-manager';

export const dynamic = 'force-dynamic';

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!(resource in RESOURCES)) notFound();

  const def = getResource(resource);
  const rows = all(`SELECT * FROM ${def.table} ORDER BY ${def.orderBy}`);

  return (
    <ResourceManager
      resource={{
        key: def.key,
        label: def.label,
        titleField: def.titleField,
        fields: def.fields,
        listFields: def.listFields,
        statusField: def.statusField,
        slugField: def.slugFrom ? 'slug' : undefined,
      }}
      rows={rows.map((row) => JSON.parse(JSON.stringify(row)) as Record<string, unknown>)}
    />
  );
}
