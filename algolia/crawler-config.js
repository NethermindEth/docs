// Algolia DocSearch crawler configuration for docs.nethermind.io.
//
// This file is the source of truth for the crawler. Paste it into the crawler
// editor at https://dashboard.algolia.com (Data sources > Crawler > Editor);
// the crawler does not read it from this repository. The write API key is held
// by the crawler and must never be committed.
//
// Indexed: the latest release (unprefixed URLs) and 2.2.0 (/2.2.0/).
// Not indexed: /next/ (unreleased), 2.1.0, 2.0.0 and 1.39.0 (unmaintained),
// the `.md` twins and the llms*.txt files.
// Every record gets the `version` and `docusaurus_tag` facets from the
// `docsearch:*` meta tags Docusaurus emits, which the site's contextual search
// filters on.

const site = 'https://docs.nethermind.io';
const indexName = 'nethermind';
const excludedVersions = ['next', '2.1.0', '2.0.0', '1.39.0'];

new Crawler({
  appId: '4I20VAM8JS',
  apiKey: 'CRAWLER_API_KEY',
  rateLimit: 8,
  maxDepth: 10,
  startUrls: [`${site}/`, `${site}/2.2.0/`],
  sitemaps: [`${site}/sitemap.xml`],
  ignoreCanonicalTo: true,
  discoveryPatterns: [`${site}/**`],
  exclusionPatterns: [
    ...excludedVersions.flatMap(version => [`${site}/${version}/`, `${site}/${version}/**`]),
    `${site}/search/`,
    `${site}/search/**`,
    `${site}/*.md`,
    `${site}/**/*.md`,
    `${site}/*.txt`
  ],
  actions: [
    {
      indexName,
      pathsToMatch: [`${site}/**`],
      recordExtractor: ({ $, helpers }) => {
        // Deepest active sidebar category, then the active navbar item.
        const lvl0 =
          $(
            '.menu__link.menu__link--sublist.menu__link--active, .navbar__item.navbar__link--active'
          )
            .last()
            .text() || 'Documentation';

        return helpers.docsearch({
          recordProps: {
            lvl0: { selectors: '', defaultValue: lvl0 },
            lvl1: ['header h1', 'article h1'],
            lvl2: 'article h2',
            lvl3: 'article h3',
            lvl4: 'article h4',
            lvl5: 'article h5, article td:first-child',
            lvl6: 'article h6',
            content: 'article p, article li, article td:last-child'
          },
          indexHeadings: true,
          aggregateContent: true,
          recordVersion: 'v3'
        });
      }
    }
  ],
  initialIndexSettings: {
    [indexName]: {
      attributesForFaceting: ['type', 'lang', 'language', 'version', 'docusaurus_tag'],
      attributesToRetrieve: ['hierarchy', 'content', 'anchor', 'url', 'url_without_anchor', 'type'],
      attributesToHighlight: ['hierarchy', 'content'],
      attributesToSnippet: ['content:10'],
      camelCaseAttributes: ['hierarchy', 'content'],
      searchableAttributes: [
        'unordered(hierarchy.lvl0)',
        'unordered(hierarchy.lvl1)',
        'unordered(hierarchy.lvl2)',
        'unordered(hierarchy.lvl3)',
        'unordered(hierarchy.lvl4)',
        'unordered(hierarchy.lvl5)',
        'unordered(hierarchy.lvl6)',
        'content'
      ],
      distinct: true,
      attributeForDistinct: 'url',
      customRanking: ['desc(weight.pageRank)', 'desc(weight.level)', 'asc(weight.position)'],
      ranking: ['words', 'filters', 'typo', 'attribute', 'proximity', 'exact', 'custom'],
      highlightPreTag: '<span class="algolia-docsearch-suggestion--highlight">',
      highlightPostTag: '</span>',
      minWordSizefor1Typo: 3,
      minWordSizefor2Typos: 7,
      allowTyposOnNumericTokens: false,
      minProximity: 1,
      ignorePlurals: true,
      advancedSyntax: true,
      attributeCriteriaComputedByMinProximity: true,
      removeWordsIfNoResults: 'allOptional',
      separatorsToIndex: '_',
      synonyms: [
        ['rpc', 'json-rpc'],
        ['el', 'execution layer', 'execution client'],
        ['cl', 'consensus layer', 'consensus client']
      ]
    }
  }
});
