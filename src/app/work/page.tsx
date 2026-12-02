import { WorkShowcaseClient } from "@/components/WorkShowcaseClient";
import { getCachedPublicWorks } from "@/lib/worksCached";
import { getWorkSchemaGraph } from "@/lib/schema";

export default async function WorkShowcasePage() {
  const works = await getCachedPublicWorks();
  const workSchema = getWorkSchemaGraph(works);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(workSchema),
        }}
      />
      <WorkShowcaseClient initialWorks={works} />
    </>
  );
}
