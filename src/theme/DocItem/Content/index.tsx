import { useDoc, useDocsVersion } from '@docusaurus/plugin-content-docs/client';
import type { WrapperProps } from '@docusaurus/types';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { markdownTwinPath } from '@site/src/theme/markdownTwin';
import Content from '@theme-original/DocItem/Content';
import type ContentType from '@theme/DocItem/Content';
import CopyPageButton from 'docusaurus-plugin-copy-page-button/react';
import React, { type ReactNode } from 'react';
import styles from './styles.module.css';

type Props = WrapperProps<typeof ContentType>;

export default function ContentWrapper(props: Props): ReactNode {
  const { metadata } = useDoc();
  const { isLast } = useDocsVersion();
  const { siteConfig } = useDocusaurusContext();
  // Only latest-version pages have a Markdown twin; the AI links of other
  // versions reference the HTML page.
  const twinUrl = isLast ? `${siteConfig.url}${markdownTwinPath(metadata.permalink)}` : null;
  return (
    <>
      <div className={styles.copyPage}>
        <CopyPageButton markdownUrl={twinUrl ? () => twinUrl : false} />
      </div>
      <Content {...props} />
    </>
  );
}
