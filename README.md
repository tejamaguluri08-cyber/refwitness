# RefWitness 2.0

**Can you account for what your release runner downloaded on Tuesday?**

[Open the interactive demo](https://tejamaguluri08-cyber.github.io/refwitness/) · [Download for offline use](https://github.com/tejamaguluri08-cyber/refwitness/archive/refs/heads/main.zip) · [Test runs](https://github.com/tejamaguluri08-cyber/refwitness/actions)

RefWitness compares GitHub Actions setup excerpts across a sequence of runs. It highlights temporary changes, lasting changes and gaps, then checks every observed commit against an optional approval list. No package installation or API token required.

## The five-run investigation

The built-in demo uses fictional names and commits. IDs below are abbreviated for readability. The engine compares all 40 characters.

| Action | Mon | Tue | Wed | Thu | Fri | History |
|---|---|---|---|---|---|---|
| publish@v2 | 14ab28c1 | **f93bc214** | 14ab28c1 | 14ab28c1 | 14ab28c1 | Returned |
| sign@v1 | 9e471ab3 | 9e471ab3 | 9e471ab3 | **7ab93e42** | **7ab93e42** | Changed |
| lint@v3 | 45a2c8be | 45a2c8be | 45a2c8be | 45a2c8be | 45a2c8be | Stable |
| cache@v4 | bc728e41 | bc728e41 | bc728e41 | bc728e41 | bc728e41 | Stable |

A Monday-to-Friday comparison misses the temporary change in publish@v2. Select that row to see each full SHA and source line. Use **Needs attention** to hide stable, compliant rows.

## Try it on your own runs

1. Extract the ZIP and open index.html with witness.js alongside it. For confidential logs use a reviewed local copy offline.
2. In [GitHub Actions](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs), open the same job in successive runs. Preserve run URLs, attempt numbers, times and originals separately.
3. Expand **Analyze your own setup logs**. Paste only redacted download lines from **Set up job**, oldest first. Add a box per run. Input order determines the timeline.
4. Optionally paste a JSON map like [approved.json](approved.json), populated with independently verified full commits. Select **Analyze runs**.
5. **Export JSON** includes every row, excerpt line numbers and skipped marker lines. **Print report** prints the current view and selected evidence. Review exports for internal names before sharing.

## Reproduce the finding in a terminal

Use Node.js 22 or newer from the extracted project. The bundled files model just the publish action.

~~~sh
node --test test.cjs
node witness.js approved.json mon.txt fri.txt
node witness.js approved.json mon.txt tue.txt fri.txt
~~~

The first comparison exits 0. The second exits 1 with a Returned finding. Redirect stdout to a JSON artifact for review. For a release gate, protect the policy and tool from changes by the job being evaluated. Use trusted setup records from completed runs.

| Exit | Meaning |
|---|---|
| 0 | All observed and required refs match the supplied policy in every excerpt |
| 1 | Review a changed, unknown or unapproved commit |
| 2 | Invalid input, missing evidence, conflicting SHAs within a run or unparsed download markers. Takes precedence over 1 |

## Evidence boundaries

The parser recognizes standalone lines like the one in [mon.txt](mon.txt), optionally prefixed by an ISO UTC timestamp. It pairs exact reference strings. Other log formats can be missed. A marker count cannot detect omissions. A matching line can be fabricated, so preserve trusted originals. A stable history alone does not establish approval.

Downloads do not prove execution. Verify publisher history and advisories, step status, job permissions and separately downloaded binaries. A change may be an ordinary release. For prevention, [pin reviewed full SHAs](https://docs.github.com/en/actions/reference/security/secure-use).

Inspired by [Aqua’s March 2026 incident advisory](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23). Related project · [Sentinel Pipeline](https://github.com/tejamaguluri08-cyber/sentinel-pipeline)
