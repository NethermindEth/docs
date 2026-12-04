import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import Heading from '@theme/Heading';
import type { Props } from '@theme/NotFound/Content';
import clsx from 'clsx';
import React, { type ReactNode } from 'react';
import styles from './styles.module.css';

// The 404 page answers like a JSON-RPC 2.0 server asked for a method it does
// not have (-32601 is the specification's "Method not found" code). The
// requested path is shown only in the browser: the static 404.html is rendered
// once for every missing URL.
export default function NotFoundContent({ className }: Props): ReactNode {
  const { pathname } = useLocation();
  const isBrowser = useIsBrowser();
  const words = isBrowser
    ? pathname
        .split('/')
        .filter(Boolean)
        .pop()
        ?.replace(/\.(md|html)$/, '')
        .replace(/[-_]+|%20/g, ' ')
    : undefined;
  const response = {
    jsonrpc: '2.0',
    id: 404,
    error: {
      code: -32601,
      message: 'Method not found',
      data: isBrowser
        ? `docs_getPage("${pathname}") returned no page`
        : 'docs_getPage returned no page'
    }
  };

  return (
    <main className={clsx('container margin-vert--xl', className)}>
      <div className="row">
        <div className="col col--8 col--offset-2">
          <Heading as="h1">Page not found</Heading>
          <p>We asked the docs for this page and got this back:</p>
          <pre className={styles.response} aria-label="JSON-RPC error response">
            <code>{JSON.stringify(response, null, 2)}</code>
          </pre>
          <p>
            No block contains this page. It may have moved, or the link may have a typo. Try one of
            these instead:
          </p>
          <ul>
            <li>
              <Link to={words ? `/search/?q=${encodeURIComponent(words)}` : '/search/'}>
                {words ? `Search the docs for “${words}”` : 'Search the docs'}
              </Link>
            </li>
            <li>
              <Link to="/">Go to the documentation home page</Link>
            </li>
            <li>
              <Link to="/get-started/intro/">Read the introduction to Nethermind</Link>
            </li>
            <li>
              <Link href="https://github.com/NethermindEth/docs/issues">
                Report a broken link on GitHub
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
