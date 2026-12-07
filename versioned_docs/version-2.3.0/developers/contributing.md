---
title: Contributing
description: Where the Nethermind code and docs live, the contribution rules, how to build and test your change, and how to report a security issue.
sidebar_position: 6
---

Nethermind is developed in the open on GitHub. This page points you to the code, the rules and the checks for a contribution.

## Code

The client lives at [github.com/NethermindEth/nethermind](https://github.com/NethermindEth/nethermind). The root of the repository holds the project rules:

- [`CONTRIBUTING.md`](https://github.com/NethermindEth/nethermind/blob/2.3.0/CONTRIBUTING.md): how to ask questions, report issues and open pull requests.
- [`CODE_OF_CONDUCT.md`](https://github.com/NethermindEth/nethermind/blob/2.3.0/CODE_OF_CONDUCT.md): the code of conduct, based on the Contributor Covenant.
- [`SECURITY.md`](https://github.com/NethermindEth/nethermind/blob/2.3.0/SECURITY.md): how to report a vulnerability.

Highlights from `CONTRIBUTING.md`:

- Ask questions on Discord, not in issues. Search the open issues before you file a new one.
- For a large change, open an issue first and agree on the direction.
- Add tests with a new feature. For a bug fix, add a test that shows the broken behaviour.
- Open unfinished work as a draft pull request.
- Don't open pull requests for style or grammar changes alone.
- Name branches in lowercase kebab-case or snake_case, for example `feature/1234-issue-title`.
- Start each new source file with the SPDX `LGPL-3.0-only` header.

## Build and test

Build Nethermind and run its tests with the .NET 11 SDK:

```bash
cd src/Nethermind
dotnet test --solution Nethermind.slnx -c release
```

For prerequisites, the Ethereum Foundation test suite and Docker images, see [Building from source](building-from-source.md).

## Security issues

Don't report a vulnerability in a public issue. Use [GitHub private vulnerability reporting](https://github.com/NethermindEth/nethermind/security/advisories/new) or email `security@nethermind.io`.

## Documentation

These docs live at [github.com/NethermindEth/docs](https://github.com/NethermindEth/docs). Read its [`CONTRIBUTING.md`](https://github.com/NethermindEth/docs/blob/main/CONTRIBUTING.md) before you open a pull request. It covers:

- local setup and where to edit each docs version
- the claims policy: document released versions only, make no comparisons with other clients, and give every performance number a public source with its date window, version, hardware and metric boundary
- the claims lint that enforces the policy

Facts on a page must match the code at the release tag, not older docs.

_Last verified: Nethermind 2.3.0_

<!-- facts: GLANCE-0019, NEW-W1DevMonitoring-0031, NEW-W1DevMonitoring-0032, NEW-W2Overview-0002, NEW-W6Ops-0011, NEW-W6Ops-0012, NEW-W6Ops-0013 -->
