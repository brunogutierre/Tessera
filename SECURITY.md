# Security policy

## Supported versions

| Version | Supported                   |
| ------- | --------------------------- |
| 0.2.x   | Yes                         |
| < 0.2   | No, please upgrade to 0.2.x |

Before 1.0, only the latest minor release receives fixes. From 1.0, the latest major release and the previous one for six months after a new major ships.

## Reporting a vulnerability

Please **do not open a public issue**. Report it privately through [GitHub private vulnerability reporting](https://github.com/brunogutierre/Tessera/security/advisories/new).

Include the affected package and version, a description of the problem, and steps or a minimal reproduction. You will get an answer within 7 days. Once a fix is released, the advisory is published with credit to the reporter, unless you prefer to stay anonymous.

## Scope

Tessera is a client-side component library. Typical issues in scope are markup injection through component inputs, unsafe handling of user-provided URLs, and supply-chain problems in the published packages. Every release is published from CI with [npm provenance](https://docs.npmjs.com/generating-provenance-statements), so you can check that a package was built from this repository.
