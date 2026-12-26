# HR & Volunteer Policies

**Status:** DRAFT / BOILERPLATE — lightweight 2027 policies for a remote, volunteer-heavy aerospace project.  
**Not legal advice. Not an employee handbook.** Counsel review is required before these policies are treated as binding.  
**Entity:** structure is evolving; see [`aether-os/LEGAL_STATUS.md`](../../aether-os/LEGAL_STATUS.md). Do not claim 501(c)(3) or employer status until filings exist.

Placeholders marked `[TBD]` need founder decisions.

Related:

- [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md)
- [`ONBOARDING.md`](./ONBOARDING.md)
- [`MEMBERSHIP_CERTIFICATES.md`](./MEMBERSHIP_CERTIFICATES.md)
- [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
- [`docs/regulatory-path.md`](../regulatory-path.md)
- [`docs/materials-coupon-test-protocol.md`](../materials-coupon-test-protocol.md)
- [`docs/ground-test-sequence.md`](../ground-test-sequence.md)

---

## 1. Purpose and scope

These policies set baseline expectations for volunteers, contributors, working-group members, and core team members of Nephelis Industries / Project AETHER.

They apply to remote/async collaboration and to any hardware, lab, workshop, ground-test, or outreach activity done for the project.

If a later written employment or contractor agreement exists, that agreement controls for that person. Until then, participants are **volunteers**.

Policy owner: **`[TBD: Founder Emeritus or designated people steward]`**.  
Review cadence: **`[TBD: e.g. annually or when entity status changes]`**.

## 2. Volunteer status

- Participation is voluntary and unpaid unless a future written agreement says otherwise.
- There is no guarantee of hours, title, certificate, or continued access.
- Volunteers may decline tasks, especially unsafe or export-sensitive ones.
- The project may pause or end a volunteer’s access for safety, conduct, capacity, or legal reasons.
- Do not represent the project to press, partners, or regulators unless authorized: **`[TBD: spokesperson list]`**.

Expense reimbursement, if any: **`[TBD: whether pre-approved expenses can be reimbursed, and the approval path]`**.

## 3. Remote / async norms

- Default to written, reviewable communication (issues, PRs, docs).
- Respect time zones and the right to disconnect. Urgent safety issues use the safety contact **`[TBD]`**, not a demand for instant chat replies.
- Claim work before starting (`claiming` on the issue).
- Keep personal contact details out of public threads.
- Meetings, if held, produce a short written note in the repo or the agreed private store.
- AI agents may propose work; humans remain responsible for merged public claims (`CONTRIBUTING.md`).
- Harassment, retaliation, and doxxing are Code of Conduct violations.

Expected response windows: **`[TBD]`**.

## 4. Hardware / lab safety

The program is **pre-hardware**. Ground tests (film acid coupons, helium float, telemetry demos) happen only through program gates. See `docs/program-gates.md` and `docs/ground-test-sequence.md`.

Rules for any future lab or workshop work:

- No solo work with concentrated acid, high-pressure gas, or other hazardous materials unless a written lab SOP and supervisor say otherwise.
- Concentrated sulfuric acid work described in `docs/materials-coupon-test-protocol.md` requires a qualified lab, PPE, fume hood, and waste rules. If those facilities are missing, **outsource**. This repository is not a substitute for institutional SOPs.
- Stop-work authority: anyone may stop a test they believe is unsafe. No retaliation for a good-faith stop.
- Required PPE, training, and supervision: **`[TBD: lab partner SOP references]`**.
- Incident reporting: **`[TBD: safety incident channel]`**, in addition to emergency services when needed.
- Minors in lab spaces: **`[TBD: whether allowed, and guardian rules]`**.
- Do not ship hardware, chemicals, or samples to a volunteer address without an approved ship-to and safety review. Gate 0 ship-to is currently blocked (`docs/ground-test-sequence.md`).

## 5. Conflict of interest

Disclose, privately, any relationship that could reasonably bias mission decisions, including:

- Employment or consulting with a competitor, vendor, sponsor, or regulator touching the mission
- Financial interest in a vendor under consideration
- Family or close personal relationship with someone you review, pay, or promote
- Use of employer time, equipment, or confidential information

Disclosure contact: **`[TBD]`**.

A conflict does not automatically bar participation. Undisclosed conflicts, or reviewing your own vendor bid, can. Recuse from the affected decision.

Gifts and vendor hospitality above **`[TBD: threshold]`** must be disclosed.

## 6. Privacy and personal data

- Collect only what onboarding needs (name or handle, contact, skills, timezone, acknowledgments).
- Do not put emails, phone numbers, addresses, nationality documents, or medical information in public issues or the public certificate ledger.
- Volunteer form data is handled by the site intake path; operators must follow **`[TBD: privacy notice URL]`**.
- Membership certificates display the name the member agrees to publish. Prefer a chosen public name if the member requests it.
- Access to volunteer lists is limited to people who need it for onboarding, safety, or certificates.
- Retention period: **`[TBD]`**. Deletion / access requests: **`[TBD: privacy contact]`**.

## 7. AI and data hygiene

AETHER OS uses AI agents. Volunteers who use AI tools on project work must:

- Keep secrets, `.env` files, tokens, and private volunteer data out of prompts and public logs
- Not paste export-controlled or unpublished hardware data into third-party AI tools without an approved data path **`[TBD]`**
- Cite sources for research claims; do not invent partners, contracts, or science results
- Treat AI output as a draft until a human verifies it
- Label AI-assisted public claims when the contribution process asks for that
- Follow `AGENTS.md` golden rules when running agent loops

Approved AI tools / data-handling path: **`[TBD]`**.

## 8. Recognition and membership certificates

Recognition is based on verified contribution, not hours claimed.

- Verified work is recorded in `aether-os/CONTRIBUTIONS.md`.
- Tracks (observer, contributor, working-group member, core) are described in [`ONBOARDING.md`](./ONBOARDING.md).
- Optional numbered certificates (`NEPH-YYYY-NNNN`) may be issued after **`[TBD: issuance policy]`**.
- Certificates are digitally signed with **ML-DSA-65 (FIPS 204)**; see [`MEMBERSHIP_CERTIFICATES.md`](./MEMBERSHIP_CERTIFICATES.md).
- A certificate is a recognition artifact. It is not employment, a security clearance, or export authorization.
- Certificates may be revoked for offboarding-for-cause, fraud, or key compromise. Revocation list location: **`[TBD: public revocation list path]`**.

Do not publish a certificate that includes personal data the member did not agree to share.

## 9. Respectful offboarding

Voluntary exit:

1. Tell the onboarding / people contact **`[TBD]`**.
2. Unclaim or hand off open issues.
3. Return lab access, hardware, credentials, and documents.
4. Confirm whether public attribution and any certificate should remain visible.

Involuntary exit (conduct, safety, export, or capacity):

1. Access is removed promptly.
2. The person receives a written reason when it is safe and lawful to share one.
3. Certificates and public role listings are updated.
4. Remaining volunteers are told only what they need to know to keep work moving.

The project does not provide employment references unless **`[TBD: reference policy]`**. Factual confirmation of volunteer dates/roles may be given with the person’s consent.

## 10. Non-retaliation and questions

Good-faith safety, conduct, privacy, or export reports are protected. Questions about these drafts go to **`[TBD: people / HR contact]`**.

When counsel is engaged, replace this boilerplate with reviewed policy and record the effective date here: **`[TBD: effective date]`**.
