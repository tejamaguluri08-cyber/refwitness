# RefWitness

**Same GitHub Actions reference, different commit?** Compare two runner setup logs offline. No dependencies, account, or server required.

[Download the app](../../archive/refs/heads/main.zip) or clone this repository. Extract the archive and open **index.html** locally. The synthetic example loads automatically.

| Demo reference | Earlier | Later | Result |
|---|---|---|---|
| example/release@v2 | aaaaaaa… | bbbbbbb… | Changed |
| example/lint@v1 | ccccccc… | ccccccc… | Same |

## Investigate a release

1. Choose two runs of the same workflow and job. Record the run URLs, attempts and UTC times separately.
2. In [GitHub Actions logs](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs), expand **Set up job**. Copy only redacted action download lines from each run. Keep original evidence separately.
3. Click **Clear both**, paste the excerpts and compare. The parser looks for records like this fictional example.

        Download action repository 'example/release@v2' (SHA:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa)

4. Export JSON for review. It includes exact references, commit IDs, excerpt line numbers and counts. Repository names may be confidential. Review before sharing.
5. For unexpected changes, verify the commits against upstream release history and advisories. Establish whether the step ran and what permissions it had. Follow your incident process if exposure is plausible. For prevention, [pin reviewed full commit SHAs](https://docs.github.com/en/actions/reference/security/secure-use).

## What the evidence means

Changed means a single distinct SHA on each side with different values. Multiple commits indicates ambiguity for a shared reference. One-sided records need separate review. Counts of skipped lines cover only lines containing the expected download marker. Other formats can go unseen.

Only exact reference strings are paired. The parser trusts supplied text. Arbitrary job output can imitate setup lines. Downloads do not establish execution. Equal SHAs can miss a temporary tag change between runs, a compromised baseline or additional binaries fetched at runtime.

## Development

Run **node --test test.cjs** from the project root with Node.js 22 or newer. Tests use synthetic records and a lightweight DOM stub. GitHub Actions runs the suite on pushes and pull requests.

Inspired by [Aqua’s March 2026 advisory](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23). Related project — [Sentinel Pipeline](https://github.com/tejamaguluri08-cyber/sentinel-pipeline).
