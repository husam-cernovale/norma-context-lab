# Norma — Context Lab v0.1

**Experimental prototype by Cernovale · Human review required · Not approved for automatic context reduction**

Norma prepares reviewable context for AI prompts. It selects whole evidence blocks using deterministic lexical matching, preserves protected instructions and the question, provides source IDs and an explicit review gate, and falls back to full context if it finds no evidence or the selection exceeds the budget. The quote checker confirms verbatim quote presence only; it cannot establish truth or entailment.

## Download and run

[Download the v0.1 source and offline application](Norma-v0.1.zip), or download [the standalone HTML](Norma-Context-Lab.html) using GitHub's download button. Extract the ZIP and open `Norma-Context-Lab.html` in a modern browser. No account or API key is needed; the browser tool makes no external requests and does not transmit or retain inputs. Never enter confidential data into an unrelated online application.

1. Enter a question and protected constraints.
2. Add evidence paragraphs with optional stable IDs (`[ID]`).
3. Inspect and pin omitted evidence, especially synonyms, exceptions and cross-references.
4. Approve, then export or copy the prompt. If unsure, use full context.

## Evidence & limitations

[Download the original evaluation evidence archive](Norma-Evaluation-Evidence-2026-12-29.zip), including frozen cases, raw outputs, graders, run configuration and report. [Read the English summary](EVALUATION.md). Model files are not distributed. The original report records its private-development status at the time it was written; the owner has since authorized publication as an experimental project.

The 24 authored synthetic tasks (12 Arabic/12 English) compared full and selected context using 144 local paired requests plus 12 oracle-restored diagnostic requests. The observed input-token reduction across three quantized local models was 46.06%–52.31% in this specific test set. The selector omitted required evidence in four cases. Accuracy did not show a reliable improvement; the strongest tested model scored 11/24 in both conditions under the strict grading rule (9/24 grounded-ID criterion in both). **NO-GO for unattended or production use.** These are local CPU tests using small models and synthetic data, not a provider billing estimate, general benchmark, certification, or evidence of superior accuracy. See the original full report and raw evidence for diagnostic caveats.

## Reproduce the application

Node 24 was used. From the source ZIP:

```sh
npm ci
node --test test.mjs
node node_modules/esbuild/bin/esbuild app.mjs --bundle --minify --platform=browser --outfile=app.bundle.js
python build.py
```

For the actual UI regression, install Python Playwright and set `CHROME_PATH` to a compatible Chromium executable, then run `python ui_test.py`. Existing 23 deterministic tests and the browser workflow passed on the evaluated version. The downloadable application is standalone and includes the fonts and mark. The UI label was updated for public experimental distribution; the matching algorithm and evaluation inputs are unchanged.

## Research context

[LLMLingua](https://arxiv.org/abs/2310.05736), [LongLLMLingua](https://arxiv.org/abs/2310.06839), [Lost in the Middle](https://aclanthology.org/2024.tacl-1.9/) and [Attribute or Abstain](https://aclanthology.org/2024.emnlp-main.463/) provide context for compression, retrieval, position and grounding. None establishes this project's performance or a novel scientific contribution.

## License

Original software and project documentation are made available under [PolyForm Noncommercial License 1.0.0](LICENSE). Copyright 2026 Eng. Husam / Cernovale. Commercial use requires separate permission. Cernovale names and logos are branding assets, not licensed as trademarks by this software license. Third-party dependencies and fonts retain their respective original MIT and SIL OFL terms (see the source ZIP's `third-party/` and `brand/fonts/OFL.txt`).
