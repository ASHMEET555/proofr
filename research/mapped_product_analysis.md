# Mapped product analysis

Access date: 6 December 2026. Sources are public pages only.

Authenticated screens were not inspected. Playwright could not launch Chromium because the browser binary was not installed, and this pass did not sign in. Nothing below describes a logged-in screen that was not printed on a public page.

## Positioning

Mapped (`https://mpped.com`) is an outreach tool for people recruiting for investment banking in the United States. The home page says it finds bankers relevant to the user and drafts personalized outreach from what they have in common. The FAQ says the audience is college students, MBA students, and early-career professionals, 18 or older, living in the United States.

It is not a sales sequencer. The acceptable-use policy (`https://mpped.com/acceptable-use`, version 1.1.0, effective 12 September 2026) limits use to lawful one-to-one professional networking and forbids marketing, lead generation, purchased lists, and bulk harvesting of addresses.

## Public onboarding

The home page shows three steps.

1. Add your background. Upload a resume and answer short questions. The sample copy asks where the person grew up and what they spend time on outside school or work.
2. Find the right bankers. A ranked list with person, role, firm, location, and one connection.
3. Review and send. A draft the user can edit. The sample subject and body use a shared school or activity, then ask for a short call.

The FAQ says a resume is required, as a PDF under 5 MB. Mapped starts reading it when the upload finishes and opens the workspace. The "Finish your profile" step is described as about 10 to 15 minutes.

## What it extracts

The public sample shows a "What Mapped read" panel split into resume facts and answer facts: school, major, organization, hometown, high school, activities, community, and interests. The FAQ says ranking uses school, experience, activities, and goals. People with the most meaningful overlap rank highest. The number next to a person is their rank.

## Ranked people and profiles

The public sample table is: rank, person, role, firm, location, connection. Example connections shown on the marketing page are a shared school or a shared activity such as lacrosse. The profile sample lists experience and education. The FAQ says the review screen shows the person's background and the overlap under their name so the user can check each personal detail.

The FAQ says people's details come from professional datasets, public professional sources, and data providers, and that a source can be out of date.

## Drafts and review before send

The FAQ says each draft draws on the resume, the profile, and the other person's background, and usually opens with something the two people have in common. Drafts are counted, including regenerations. Sending is not counted. Nothing goes out until the user approves it. Mail is sent from the user's own Gmail or Outlook, with no Mapped branding. The user can upload a resume, get drafts, and review them before connecting a mailbox. The mailbox is requested when the first emails are scheduled.

Follow-ups are drafted, not auto-sent. If someone is still in Contacted after 7 days, a follow-up appears, then again on day 14 and day 21. Gmail replies are not read. The user marks a reply. Outlook can read the inbox only if that setting is turned on. Mapped says it never reads Gmail.

## Pricing and privacy

Pricing page, last updated 5 November 2026 (`https://mpped.com/pricing`):

- Basic is $0. 10 drafts a month, up to 1,000 profiles, default templates.
- Pro is $50 a month. 1,000 drafts a month, up to 250 in any 7 days, all profiles, custom templates, and analytics.

Privacy policy version 1.5.0, effective 8 November 2026 (`https://mpped.com/privacy`): the directory includes people without accounts. Facts come from professional datasets, public sources, providers, users, and derived relationships. Resume reading uses Anthropic, with OpenAI and Alibaba Cloud Qwen as other model providers. Google account data is described as not sold and not used to train models. Aagaz does not call those APIs.

## What Aagaz adopts

- A fact panel the user can correct
- A ranked list with one visible reason
- A profile before the draft
- Human review before any send
- A pipeline the user updates, including a manual reply

## What Aagaz changes

- The pool is Indian startups and founders, with sources stored on each fact
- Emails are labeled by how they were found. An MX record is not called deliverable
- No inbox reading, no automatic follow-up send, and no open tracking
- Sends in this assignment cannot go to a founder address
