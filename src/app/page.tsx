import Home from "@/components/Home";
import { getSchemas, jsonLd } from "@/lib/content";
import { managedCanonical, managedMetadata, managedSchema, publicContent } from "@/lib/admin/content";

export async function generateMetadata() {
  return managedMetadata("", false, await publicContent("page", ""));
}

export default async function Page() {
  const record = await publicContent("page", "");
  const schemas = getSchemas("");
  const schema = managedSchema("", record);
  if (schema) schemas.push(schema);
  return (
    <>
      <link rel="canonical" href={managedCanonical("", false, record)} />
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(s) }}
        />
      ))}
      <Home fields={record?.fields} />
    </>
  );
}
