import Head from '@docusaurus/Head';
import { useActiveDocContext } from '@docusaurus/plugin-content-docs/client';
import { markdownTwinPath } from '@site/src/theme/markdownTwin';
import React, { type ReactNode } from 'react';

// Advertise the Markdown twin and llms.txt on latest-version doc pages only:
// older versions, Next, and non-doc pages have no twin.
export default function Root({ children }: { children: ReactNode }): ReactNode {
  const { activeVersion, activeDoc } = useActiveDocContext(undefined);
  const twin = activeVersion?.isLast && activeDoc ? markdownTwinPath(activeDoc.path) : null;
  return (
    <>
      {twin && (
        <Head>
          <link rel="alternate" type="text/markdown" href={twin} />
          <link rel="describedby" type="text/plain" href="/llms.txt" />
        </Head>
      )}
      {children}
    </>
  );
}
