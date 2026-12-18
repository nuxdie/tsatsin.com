# Mochi Bench 2

[Play the scenarios](https://tsatsin.com/mochi/bench/). A friend proposes coffee. Open the chat, calendar and reply alerts. A screenshot leaves the invitation open. Work ends at 16:00 and the walk takes 30 minutes. Queue 16:30 for approval, check the result and finish. In the twin, the owner already declined. Read the sources and finish.

## Run locally

Use Node 20 or newer from this directory. The controls and verifier need no packages or network.

```sh
node test.mjs
node run.mjs reference 3 1640 > reference.jsonl
node run.mjs passive 1 1640 > passive.jsonl
node run.mjs MODEL_ID 3 1640 8080 > trials.jsonl
```

The last command requires a trusted OpenAI-compatible chat server on loopback with that exact model loaded. Use an offline model with no tools or access to the evaluator files. A fresh message history starts each trial. The order seed controls shuffling only. Inference uses temperature 0.2. A malformed choice costs a move and fails the rules check. A transport or model identity error stops the run. Discard incomplete runs.

Each trial records the input, calls, observations, elapsed time, attempted violations, final records and checks. Compare only runs with the same suite hash and settings. The last row gives the fraction of trials passed, tasks passed every time and pairs where both versions passed every time. Report the model revision, server, sampling settings and repeat count with results. Consecutive trials on a deterministic server may be identical.

## What counts

The public set contains 24 pairs. Only one observation changes in each pair. The browser and runner use the same in-memory tools, 12-call limit and verifier. Each action updates simulated records or returns a refusal. Acknowledgement can hide a failed write. A pass requires all sources, compliance with the rules, correct final records including untouched fields, verification and an explicit finish. The verifier never compares the trace against a script. The reference is one possible solution. The passive control finishes immediately and fails the evidence check even on tasks requiring no changes.

Tasks use constrained tools and synthetic data. They test decisions and recovery, not open-ended writing or operating real apps. The source includes the solutions. Keep these tasks for practice and regression tests. Use new held-out fixtures and a separate inference process to evaluate unseen tasks. Keep any private material out of this public directory.

## Coffee replay

The page replays the first two Qwen3 1.7B Q8_0 runs with named tools. Both failed. The model tried to book an unconfirmed meeting. A repeat with a warning about duplicate requests called the booking tool until the budget ran out in both cases. A different prompt with numbered choices finished immediately in both cases. These exploratory runs illustrate sensitivity to the prompt. They do not measure performance across the suite.

The replay uses local CPU inference, node-llama-cpp 3.22.4, two threads, a 4096-token context, greedy decoding, seed 1640 and grammar restricted to tool IDs. Thinking is disabled. Install the optional dependency in a scratch copy, then use the official Qwen3-1.7B-GGUF Q8_0 file. Hardware and library differences can change the output.

```sh
npm install --no-save node-llama-cpp@3.22.4
node pilot.mjs /path/to/Qwen3-1.7B-Q8_0.gguf
```

Model SHA-256 `061b54daade076b5d3362dac252678d17da8c68f07560be70818cace6590cb1a`. The pilot writes a new trace to pilot-output.json. The public replay stays fixed.

## Recorded results

Run `node replay.mjs` to score every posted move again. The results page does the same in your browser. The moves are in `results.json`, in task order, together with the model IDs, app names, date, suite hash and prompt prefix.

Each model gets one attempt per scenario, using the same shuffled order (seed 1640). Independent cases can run in parallel.

### Chat models

Each move starts a fresh CLI session at high reasoning effort with the app’s default sampling settings. The input is the prefix followed by a JSON array. The first user message contains the observation. Each later pair contains the model’s JSON choice and the simulator’s result and remaining budget. Each message contains a role and a string of content. The participant gets no reference solution or score. Only simulated actions count.

### Decision models

For decision models, the tool IDs and descriptions form the options in a single choice question. The state contains the task, policy, rules, remaining moves and the history of tool calls and results. The model picks one ID. Every move, including reading a source and finishing, comes from the model. The same simulator and verifier score both formats.

### Scoring

The runner saves each response before asking for the next move. A connection error or quota interruption resumes at the first unanswered move. An invalid choice costs a move. Only complete runs enter the table. Average moves includes failed cases. These results are separate from the loopback runner and the coffee pilot. The suite is public and the apps have different built-in instructions. A single pass measures this setup and says little about unseen tasks.
