# JD Analyzer

An [n8n](https://n8n.io) workflow that takes a pasted job description and returns a structured fit score plus yellow/red flags against your own profile. A personal triage tool — not a job-application bot.

## What it does

Paste a job description into a form, get back:

- **Structured extraction** of the role (title, company, stack, seniority, location, remote stance, comp, must-haves, nice-to-haves, hiring process)
- **Fit score** (0–50, across five dimensions: stack fit, seniority, location, AI/LLM-apps alignment, team shape)
- **Yellow flags** — things worth probing in a screening call
- **Red flags** — likely no-go

All scored against _your_ profile — your strengths, target lane, hard rejects, and yellow-flag triggers, written once in the workflow.

Built for the kind of job hunt where you'd rather think clearly about ten roles than half-read fifty.

## What it isn't

- **Not a job-application bot.** No auto-submit. No automated outreach. No spam.
- **Not a magic shortlist.** It's a triage helper. You still decide what to apply to.
- **Not an AI-screen-the-humans tool.** It screens job descriptions against _your_ criteria.

If your use case is high-volume auto-applying, this is the wrong tool.

## Workflow architecture

```
Form Trigger
  └─ Set (your profile)
       └─ LLM: Extract structured JD
            ├─ LLM: Score fit         (parallel branch)
            └─ LLM: Flag risks        (parallel branch)
                 └─ Merge
                      └─ Format Markdown
                           └─ Form Response
```

Extract / Score / Flag are independent LLM calls — each prompt stays focused, latency parallelizes, and you can tune the model per node if you want to optimize cost vs. quality.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (Engine 24+ recommended)
- [OpenAI API key](https://platform.openai.com/api-keys) — V1 uses `gpt-5.4-mini` (~€0.0001–0.001 per JD analyzed)

## Setup

```bash
# 1. Clone
git clone https://github.com/tp-coder/n8n-jd-analyzer.git
cd n8n-jd-analyzer

# 2. Configure secrets
cp .env.example .env
# Edit .env and fill in N8N_BASIC_AUTH_USER, N8N_BASIC_AUTH_PASSWORD, N8N_ENCRYPTION_KEY

# Generate an encryption key:
openssl rand -hex 32
# Paste the output into N8N_ENCRYPTION_KEY in .env

# 3. Start n8n
docker compose up -d

# 4. Open http://localhost:4025 in your browser
# Log in with the basic auth credentials from .env
```

Once n8n is running:

1. **Set up the OpenAI credential** — _Settings → Credentials → New → OpenAI_ → paste your API key
2. **Import the workflow** — _Workflows → Import from File →_ select `workflows/jd-analyzer.json`
3. **Customize your profile** — open the imported workflow, click the _Set_ node labeled "Your profile", replace the placeholder text with your own profile (see [Customizing your profile](#customizing-your-profile) below)
4. **Activate** the workflow
5. **Use it** — open the Form Trigger node, copy the form URL, paste a JD, see the result

> **About the encryption key:** n8n uses it to encrypt all stored credentials (including your OpenAI key). If you lose the key, you lose access to those credentials. Save it somewhere safe — password manager, sealed envelope, whatever you use for secrets you can't afford to lose.

## Customizing your profile

The workflow's _"Your profile"_ Set node holds a single blob string describing you. The downstream Score and Flag prompts use it to evaluate JDs against your criteria.

A useful profile blob covers roughly:

- **Identity & experience** — who you are, years, primary stack
- **Target role** — what you're actually looking for (seniority, lane, location)
- **Hard rejects** — things that auto-disqualify a JD (e.g. US-only, on-site-only, equity-only comp)
- **Yellow-flag triggers** — patterns that need probing (e.g. "AI but actually CRUD with a chatbot")
- **Strengths** — what makes you competitive
- **Honest gaps** — what you'd flag as a learning curve

Honesty matters — including the gaps. The Score and Flag prompts work better when they know what's actually a stretch vs. a strong fit.

Example shape (fictional):

> Senior backend engineer, 10+ yrs TypeScript/Node/Postgres. Currently building a multi-tenant content platform. Target: Senior IC, LLM applications (agents, RAG, tool-use), EU remote. Hard rejects: US-only, on-site-only, equity-only comp. Yellow flags: ML-platform-only roles, vague responsibilities, "AI" roles that are actually CRUD. Strengths: ship-fast TS/Postgres, multi-tenant data, agentic orchestration. Gaps to flag honestly: limited Vue, formal A/B testing infra.

## Test JDs

Three example JDs live in `examples/jds/` to verify the workflow against your profile:

- `sr.product-engineer.txt` — Senior Product Engineer (real public posting)
- `sr.engineer_I-II_core-workflow-engine.txt` — Core engineer role (real public posting)
- `fake-us-ml-role.txt` — fabricated US-only ML role, useful for testing hard rejects

Paste each into the form and verify the output reflects your profile sensibly.

## Cost

V1 uses `gpt-5.4-mini` for all three LLM nodes. Each JD analyzed runs three calls (Extract, Score, Flag), each ~1–2k tokens.

Estimated cost: **€0.0001–0.001 per JD.** Triaging a hundred JDs costs less than a coffee.

If you want higher quality at higher cost, switch the model per node to `gpt-5.4-mini`, or swap in the Anthropic node with `claude-sonnet-4-6` and provide an Anthropic credential.

## Known limitations

- **LLM hallucinations in extraction.** The Extract prompt is asked to return JSON with `null` for fields not stated, but LLMs occasionally invent. Spot-check before treating the output as ground truth.
- **Profile sensitivity.** A vague profile produces vague scores. The tool is only as discerning as your profile blob is honest and specific.
- **No JD deduplication.** Each paste is analyzed fresh. If you want batch analysis with dedup, that's a V2 thing — see Roadmap.
- **English-language JDs assumed.** The prompts are in English. JDs in other languages may extract less reliably; depends on the model.

## Roadmap (maybe)

- **V2** — auto-pull AI-eng JDs from Ashby/Greenhouse/Lever, dedup + score in batch, output a "where to apply" sheet.
- **V3** (auto-apply) — **explicitly rejected.** See [What it isn't](#what-it-isnt).
- **Alt-V3** — generate a cover-letter draft tailored to a specific JD, still human-in-the-loop for sending. Maybe.

## License

MIT — see [LICENSE](./LICENSE).
