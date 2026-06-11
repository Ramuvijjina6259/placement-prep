================================================================================
PROMPT ENGINEERING — ITERATION LOG & NOTES
Role: Member 2 | System Prompt Engineering
================================================================================
Use this document to track your prompt versions, what changed, and why.
This is required for documentation and shows your engineering process.
================================================================================

VERSION HISTORY
───────────────────────────────────────────────────────────────────────
v1.0 (Initial)
What changed: First full version
Why: Starting point based on project spec

v1.1 (If needed — document your changes here)
What changed: [Example: Added fallback for no-programming-background case]
Why: [Example: Test 4 was generating a standard plan incorrectly]

v1.2 (Continue adding...)
What changed:
Why:
───────────────────────────────────────────────────────────────────────

HOW TO ITERATE THE PROMPT (Member 2's Workflow)
───────────────────────────────────────────────────────────────────────

Step 1: Run a test conversation from test_conversations.txt
Step 2: Compare actual bot response to expected response
Step 3: If it fails, identify the exact instruction that's missing or unclear
Step 4: Add/modify that instruction in main_system_prompt.txt
Step 5: Re-run the test — repeat until PASS
Step 6: Document the change in this log

COMMON FAILURE MODES TO WATCH FOR:
- Bot gives generic advice ("practice DSA daily") → Add more specificity rules
- Bot gives same plan for different profiles → Strengthen personalization logic
- Bot doesn't ask assessment questions → Move assessment section higher in prompt
- Bot recommends paid resources → Add explicit "free only" rule
- Bot is too harsh on missed check-ins → Adjust tone rules in Section 4
───────────────────────────────────────────────────────────────────────

HOW TO PASS THE SYSTEM PROMPT TO THE API
───────────────────────────────────────────────────────────────────────

In your API call (for Member 4 - API integration), the system prompt goes here:

  response = client.messages.create(
      model="claude-sonnet-4-20250514",
      max_tokens=1000,
      system=SYSTEM_PROMPT,       ← paste content of main_system_prompt.txt here
      messages=conversation_history
  )

Member 4 should load the system prompt from a file, not hardcode it:

  with open("system_prompts/main_system_prompt.txt", "r") as f:
      SYSTEM_PROMPT = f.read()

This way, Member 2 can update the prompt without touching the code.

ALSO: The knowledge base JSON should be injected into the system prompt.
Add this line at the end of the system prompt before sending to API:

  SYSTEM_PROMPT += f"\n\nKNOWLEDGE BASE:\n{json.dumps(knowledge_base, indent=2)}"

  where knowledge_base = json loaded from placement_knowledge_base.json
───────────────────────────────────────────────────────────────────────

PROMPT LENGTH NOTE:
───────────────────────────────────────────────────────────────────────
The current system prompt + knowledge base JSON will be ~4000-5000 tokens.
This is within Claude's context window (200K tokens) — no issues.
Keep conversation history to last 10 messages to stay efficient.
───────────────────────────────────────────────────────────────────────
