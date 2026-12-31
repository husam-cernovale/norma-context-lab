# Local paired evaluation: Norma v0.1 (29 December 2026)

**Decision: NO-GO for automatic use.** 24 frozen synthetic bilingual tasks, three CPU-local quantized instruction models. 144 full/compact model runs and 12 oracle-restored diagnostic runs, 156 total. Reference prompts and raw results are included in the evidence ZIP. Actual reported prompt tokens, not invoices:

| Model | Full → compact input tokens | Reduction | Schema-valid correct answer (full → compact) | Correct + complete source IDs |
|---|---:|---:|---:|---:|
| Qwen2.5-0.5B Q4_K_M | 13,468 → 7,264 | 46.06% | 2/24 → 3/24 | 2/24 → 1/24 |
| SmolLM2-360M Q8_0 | 18,593 → 8,867 | 52.31% | 1/24 → 0/24 | 0/24 → 0/24 |
| Qwen2.5-1.5B Q4_K_M | 13,468 → 7,264 | 46.06% | 11/24 → 11/24 | 9/24 → 9/24 |

Whole required evidence was retained in 18/22 answerable cases, and 26/30 required source IDs were retained. Missing synonyms and cross-references caused four evidence failures. Oracle restoration rescued both Arabic failures for Qwen2.5-1.5B in the diagnostic subset, so the loss is material. Reference o200k_base aggregate 11,927 → 6,301 tokens (47.2%).

## Method and reproduction

Read the original `eval-v01/protocol.md`, extension note, `restored-protocol.md`, bilingual tasks in `cases.mjs`, and the full Arabic report `Norma-Evaluation-Report.md` inside the evidence archive. `frozen-sha256.txt` verifies the frozen artifacts. `models-manifest.md` describes pinned model revisions and runtime. Place model GGUFs at the listed paths and the official llama.cpp CPU release under the listed directory before using the runners; they overwrite result files, so run in a separate working copy. To reproduce scoring without inference, extract the evidence archive and run `python eval-v01/grade.py`, `python eval-v01/diagnostic_grade.py` and `python eval-v01/report.py`. The original experiment used llama.cpp b13805, temperature 0, seed 42, max 64 output tokens and independent prompts, with caching disabled.

## Limitations

No real customer data, no independent holdout, weak small-model baselines, prompt-schema bias toward answer A, 28 output-length stops, and no representative billing or latency measurement. Source IDs do not establish truth or entailment. The Qwen 1.5B run was exploratory; the 12 diagnostic runs had oracle evidence, not an improved product. Inspired by published evaluation principles from [OpenAI](https://developers.openai.com/api/docs/guides/evaluation-best-practices) and [Anthropic](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests), not their internal tests or an endorsement.

Next: recover cross-references/semantic synonyms, fail open on ambiguity, freeze independent bilingual cases, improve output schema and evaluate larger models with human review before any automatic deployment.

## Targeted selector regression (30 December 2026)

Four new, independent synthetic cases isolate the previously observed failure modes: an English reimbursement query against refund evidence, an Arabic استرجاع query against استرداد evidence, an English source reference, and a two-hop Arabic reference chain. The baseline is the v0.1 lexical selector in the preceding section. Required evidence retention rose from 4/7 to 7/7 source blocks. Across these cases, the sum of serialized context tokens fell from 2,396 to 520 (78.30%); the two synonym-only cases now omit unrelated distractors, while the reference cases retain their linked evidence. Counts use the same local o200k_base tokenizer and include prompt serialization.

This is a targeted regression check on four hand-authored examples, not a holdout benchmark or a general accuracy claim. A separate regression confirms that if following references would exceed the budget, Norma retains full context and switches to manual review. Run node --test test.mjs to check the selector and node eval-followup.mjs to reproduce the token and evidence-retention comparison.

