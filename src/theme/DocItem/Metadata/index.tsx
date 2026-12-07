import Head from '@docusaurus/Head';
import { useDoc, useDocsVersion } from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Metadata from '@theme-original/DocItem/Metadata';
import React, { type ReactNode } from 'react';

export default function MetadataWrapper(): ReactNode {
  const { metadata } = useDoc();
  const version = useDocsVersion();
  const { siteConfig } = useDocusaurusContext();
  const released = version.version !== 'current';
  // Permalinks have no trailing slash; match the canonical URL the site serves.
  const { permalink } = metadata;
  const pagePath =
    siteConfig.trailingSlash && !permalink.endsWith('/') ? `${permalink}/` : permalink;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: metadata.title,
    description: metadata.description,
    url: `${siteConfig.url}${pagePath}`,
    inLanguage: 'en',
    version: version.label,
    dateModified: metadata.lastUpdatedAt
      ? new Date(metadata.lastUpdatedAt).toISOString()
      : undefined,
    about: {
      '@type': 'SoftwareApplication',
      name: 'Nethermind',
      applicationCategory: 'DeveloperApplication',
      softwareVersion: released ? version.version : undefined
    },
    isPartOf: { '@type': 'WebSite', name: siteConfig.title, url: siteConfig.url },
    publisher: { '@type': 'Organization', name: 'Nethermind', url: 'https://www.nethermind.io' }
  };
  return (
    <>
      <Metadata />
      <Head>
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Head>
    </>
  );
}
