# Archived planning discussion

This transcript includes earlier proposals. See the [current plan](plan.md) for the current project scope.

## User

I want to create a wedding invite website.
I need a frontend for guests, for admin (the couple - us), register alone or with plus one, backend, and DB.
Tell me what can I miss out.
I want to send messages with whatsapp.
I want to be able to add new users to send them the invite in the admin section and be able to add a phone number.
I want to generate a randmon str for every number so i'll know who filled the invitation (maybe base64 the number).

tell me what you think and give new ideas

## Assistant

I’ll check the project context and current WhatsApp options, then suggest a practical structure, likely missing features, and a secure way to identify each guest.

## Activity

    $ pwd; rg --files -g 'AGENTS.md' -g 'package.json' -g 'README*' -g 'astro.config.*' -g 'SKILL.md'
    /home/liela/projects/wedding
    ✗ (1) • 0ms

## Activity

    Searched the web for site.developers.facebook.com WhatsApp business platform opt in template messages 24 hour customer service window

## Assistant

I’d build this around **personal invitations with a simple RSVP form**, plus a private dashboard for you both. Guests shouldn’t need to create accounts.

The most important design choice: **an invitation, a phone number, and a guest are different things.** One invitation might cover a couple or a family, with one contact number.

**Guest experience**

Each guest receives a personal link through WhatsApp, opens the invitation, and sees:

- Your names, date, venue, schedule, and directions.
- “Will you attend?” with yes / no / undecided.
- “Coming alone or with a plus one?” only if their invitation allows it.
- Companion’s name, meal preferences, allergies, and optional notes.
- A confirmation screen and the ability to change their response until your deadline.

Make it mobile first, with large buttons and a short form. If your guests use Hebrew and English, support both languages and right-to-left layouts.

**Your admin dashboard**

I’d include:

- Add/edit guests and phone numbers, with country codes and duplicate detection.
- Set the number of people allowed on each invitation.
- Import guests from a spreadsheet.
- Search and filter by attending, declined, unanswered, family, friends, and side of the couple.
- Send invitations, resend links, and remind only people who haven’t answered.
- Record responses manually when someone replies by phone.
- See totals for attendees, companions, meals, and allergies.
- Export the final list for the venue.
- Separate logins for both of you, with a record of changes.

Keep “invitation sent,” “link opened,” and “RSVP submitted” separate. Opening a link is not confirmation of attendance.

**Use a random token, not Base64**

Base64 is reversible, so encoding a phone number exposes it and makes links predictable.

Instead, generate a cryptographically random token for each **invitation**, for example:

```text
https://your-wedding.com/i/<random-token>
```

A practical implementation is 32 random bytes encoded with Base64url. Store a hash of the token in the database, linked to the invitation. Changing a phone number then won’t break the invitation, and you can revoke or regenerate a link if needed.

This tells you **which invitation was answered**. It doesn’t prove who physically filled it out: anyone with the link could respond. For a wedding, that tradeoff is usually reasonable; phone verification would add friction.

Also, opening a link should never submit an RSVP—WhatsApp link previews can visit links automatically.

**WhatsApp: choose how automated you want it**

There are two useful approaches:

| Approach          | How it works                                                                    | Tradeoff                                                                                                |
| ----------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Manual sending    | Admin button opens WhatsApp with the personalized message ready; you press Send | Simple setup; no reliable automatic delivery tracking                                                   |
| Automated sending | Your backend sends through the official WhatsApp Business Platform              | Supports automation, but requires onboarding, consent handling, approved templates, and messaging costs |

For the official platform, Meta requires recipient opt-in; messages outside the 24-hour customer service window must use approved templates. That makes WhatsApp integration something to decide early. [Meta’s messaging policy](https://whatsappbusiness.com/policy/)

For a single wedding, I’d start with manual sending unless automatic bulk invitations and reminders are essential.

**Backend and database**

One application with guest pages, protected admin pages, server-side endpoints, and a relational database is enough. No microservices needed.

The main records would be: invitations, contacts, attendees, RSVPs, admin users, and message history. Enforce guest limits on the server, protect guest data behind admin authentication, and keep database backups.

**Things you might otherwise miss**

- Families and children: do some invitations need more than two places?
- Partial attendance: ceremony only, reception only, or both.
- RSVP deadline and a way to contact you afterward.
- Transportation needs and accessibility requests.
- Failed messages and guests without WhatsApp.
- Preventing duplicate reminders and duplicate submissions.
- Keeping phone numbers and dietary details private.
- A plan to export and delete guest data after the wedding.

Nice additions are **Add to Calendar**, Waze/Google Maps buttons, a transport signup, and a day-of information page. I’d leave seating plans and photo uploads for a later version—the invitation, RSVP, guest management, and messaging workflow should come first.

## User

I want it to fit my needs only - no one else will use it.
I have max 300 and I will want to send twice, max three times

## Assistant

That makes this much simpler: **one wedding, up to 300 guests, and only 2–3 rounds of messages.** You don’t need a platform with multiple couples, subscriptions, or complicated permissions.

I’d scope it like this:

- **Guest page:** your invitation, event details, directions, attendance, plus-one name, and dietary requirements.
- **Private admin page:** add names and phone numbers, allow a plus one per invitation, edit responses, and filter unanswered invitations.
- **Dashboard:** invited people, confirmed attendees, declined, and unanswered.
- **Small database:** invitations, guests, responses, and message history.
- **Personal links:** random tokens per invitation, independent of phone numbers. No guest accounts.

For messaging, your three rounds could be:

1. Initial invitation.
2. RSVP reminder, sent only to unanswered invitations.
3. Final event details, sent only to confirmed attendees.

**WhatsApp sending is the main decision.** At your maximum, that could mean up to 900 individual sends, though targeting reminders will reduce that.

A “Send in WhatsApp” button is straightforward to build, but you still press Send for every recipient. It works if you’re comfortable doing that manually. If you want one button to send a whole round, the official WhatsApp integration is worth considering despite the setup requirements mentioned earlier. Low volume alone doesn’t remove those requirements.

For manual sending, I’d build a queue: open the next guest’s prepared message, then let you mark it as sent. The dashboard should distinguish that manual record from verified delivery.

I’d keep spreadsheet import/export, duplicate phone detection, backups, and the ability to update an RSVP. I’d skip seating charts, photo uploads, guest accounts, and phone verification initially.

One detail to settle before building: **does “300” mean 300 people including companions, or 300 invitations/contact numbers?** That affects both the guest model and how much manual sending you’ll have.

## User

$grill-me me about what else did I miss

## Assistant

I’m using the grilling skill to stress-test the plan and uncover decisions we haven’t made yet.

## Activity

    $ cat .agents/skills/grilling/SKILL.md
    ---
    name: grilling
    description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
    ---

    Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

    Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

    Format a round like so:

    ```
    ❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

    ➡️ <your recommended answer>

    ---

    ❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

    ➡️ <your recommended answer>
    ```

    Word each question so "yes" accepts your recommended answer.

    Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

    Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it; don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The _decisions_ are the user's: put each to them and wait.

    The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.
    ✓ • 0ms

## Assistant

Let’s start with the decisions that shape everything else. You can answer **“yes”** to accept a recommendation, or give your alternative for each number.

❓ **Q1 — Who counts toward 300?** Should we treat 300 as the maximum number of **people, including companions and children**, with potentially fewer phone numbers and invitations?

➡️ Yes: track invitations and total invited people separately.

---

❓ **Q2 — Who is allowed to join?** Should you explicitly set each invitation’s allowance—one person, two people, or a named family—so guests cannot bring extra people without your approval?

➡️ Yes: you control the allowance; guests enter names for the people attending.

---

❓ **Q3 — WhatsApp effort versus setup:** Do you want to send each round automatically, rather than personally pressing Send for every invitation? Two or three rounds could still mean hundreds of manual actions.

➡️ Yes: plan for official automated sending, with setup and messaging costs. Manual sending remains an option if you prefer less integration work.

---

❓ **Q4 — What does the link prove?** Are you comfortable treating possession of the personal invitation link as permission to answer, even if the recipient forwards it?

➡️ Yes: use an unguessable, revocable link without phone verification. It identifies the invitation, not the person holding the phone.

---

❓ **Q5 — How will the guest list start?** Should we support importing your existing list from a spreadsheet, alongside adding guests individually?

➡️ Yes: preview the import and flag duplicate phone numbers before saving.

---

❓ **Q6 — Who can manage it?** Will only you and your partner manage invitations and responses, with separate private logins?

➡️ Yes: two administrators with the same access. Decide later if parents or a planner need access.

---

❓ **Q7 — What exactly are guests accepting?** Is there one wedding event with one attendance answer, rather than separately invited ceremonies, meals, or celebrations?

➡️ Yes: one RSVP covering the wedding. Separate event attendance only if your actual plans require it.

---

❓ **Q8 — Languages:** Should the invitation support Hebrew and English, including right-to-left layout?

➡️ Yes: let each guest switch languages and remember their choice.

---

❓ **Q9 — Changes and deadlines:** Should guests be able to change their response until a deadline you set, then contact you for later changes?

➡️ Yes: show their saved response when they revisit, allow edits before the deadline, and let you override it afterward.

---

❓ **Q10 — What must the final list deliver?** Is your required outcome an accurate attendee count and an export containing names, companions, meal choices, and dietary requirements?

➡️ Yes: make that the core deliverable. Add transport and accessibility questions only where you can act on the answers.

## User

300 is the maximum number of people I will send an invite to

I will give an option for plus one only

I want to be able to personally send with custon messages with include and exclude to automatiic sending

The link should not prove anything - I though so at first but is there a way to know if the link has been forwarded

Adding guests one by one without importing from excel

Me and my fiance can manage it - should be behind a login with username and password

the guests shouls expect everything a regular RSPV service will provide

both english and hebrew and decide it when inserting a guest

they should be able to change a response

We want to know who RSPV and who didn't

## Assistant

We now have: up to **300 invitation recipients**, optional plus ones, individual guest entry, two password-protected admin accounts, a language chosen per guest, editable responses, and clear tracking of who answered.

On forwarding: **the link alone cannot reliably tell you whether it was forwarded.** It still identifies the original invitation. A different device could simply mean the same guest changed devices. I wouldn’t flag guests based on that.

The next decisions are:

❓ **Q11 — Actual attendance capacity:** If all 300 recipients can bring someone, that could mean **600 attendees**. Should “300” only limit invitation recipients, with a separate count of potential and confirmed attendees?

➡️ Yes: keep those counts separate, and let you enable or disable the plus-one option for each recipient.

---

❓ **Q12 — Personal and automatic messaging:** Do you mean that every guest can have a custom message and an “include in automatic sending” switch, while you can still send to anyone manually?

➡️ Yes: support a default message with name and invitation-link placeholders, individual overrides, and exclusion from automatic batches.

---

❓ **Q13 — Control over each batch:** Should automatic sending mean you select the audience, review the messages and exclusions, then press Send—rather than messages going out on a schedule without review?

➡️ Yes: start with reviewed batches. Show exactly who will receive each round and prevent accidental duplicate sends.

---

❓ **Q14 — Forwarded-link behavior:** If someone forwards their invitation, should anyone opening it see and edit the **original recipient’s RSVP**, without creating another invitation?

➡️ Yes: display “Invitation for [guest name]” clearly. New invitees must be added by you; forwarding doesn’t create extra places.

---

❓ **Q15 — What does “regular RSVP service” include?** Would this guest form cover what you expect: attendance yes/no, coming alone or with a companion when allowed, companion’s name, dietary requirements, and an optional note—alongside event details, directions, and Add to Calendar?

➡️ Yes: use those as the baseline. If you expect phone calls to unanswered guests, seating arrangements, transportation registration, or human follow-up, name those explicitly; they’re additional workflows.

---

❓ **Q16 — Changes after answering:** Should guests edit their answer through the same link until an RSVP deadline, with later changes handled by you?

➡️ Yes: preserve the previous response in admin history and highlight changes to attendance or party size. You can always edit a response yourself.

---

❓ **Q17 — What counts as “answered”?** Should both “attending” and “not attending” count as answered, while unanswered guests remain a separate group eligible for reminders?

➡️ Yes: show **unanswered / attending / declined**, plus confirmed headcount. Opening the invitation does not count as answering.

---

❓ **Q18 — Answers received elsewhere:** If someone tells you on WhatsApp or by phone, should you be able to record their RSVP manually and immediately remove them from unanswered reminders?

➡️ Yes: mark the response as entered by an administrator and use it in the same counts and reminder filters.

## User

The maximum amnout is around 300

yes - we can custom make a message and include them in the automatic

yes - we select the guests in the automatic batch

For Q14 IDK the annser

Add to Google caldender, waze and address - to see if you have RSVP (idk if they let you)

we want to change after answer

yes

yes

## Assistant

Settled: you’ll select recipients for each automatic batch, customize messages, and record answers yourselves when needed. Guests can update existing answers, and you’ll see who answered and who hasn’t.

The guest page can show **“Your saved response: attending, 2 people”** when they reopen their personal link. Google Calendar and Waze buttons are separate conveniences; they don’t confirm an RSVP.

❓ **Q19 — Forwarded invitations:** Since you’re unsure, shall we keep the simplest behavior: the link opens the original guest’s invitation, clearly displays their name, and lets the holder update that invitation?

➡️ Yes: no forwarding detection or phone verification. You can replace the link if it gets shared accidentally.

---

❓ **Q20 — What does “around 300” limit?** Should we treat 300 as an estimate, without blocking you from adding more guests? The dashboard would separately show invitation recipients and total attendees including plus ones.

➡️ Yes: no hard limit. You set plus-one permission per invitation.

---

❓ **Q21 — Couple invited twice:** If you invite two people who are already a couple, should you normally create **one invitation for both**, rather than two invitations that each allow another companion?

➡️ Yes: one primary contact with one companion, with an optional prefilled companion name. This avoids counting the same person twice.

---

❓ **Q22 — Changes until when?** Should guests be able to change their answer until a configurable deadline, after which the page shows their saved response and asks them to contact you?

➡️ Yes: guests can edit until the deadline; you can edit anytime.

---

❓ **Q23 — Calendar and directions:** Should every invitation include the written address, Waze directions, and an Add to Google Calendar button, regardless of whether the guest has answered?

➡️ Yes: show these alongside the event date and times, with a separate section showing their RSVP status.

---

❓ **Q24 — Failed messages:** If an automatic message fails, should it appear in a “Needs attention” list, with an option to correct the number or send manually?

➡️ Yes: distinguish failed delivery from unanswered invitations, and let you retry selected failures.

---

❓ **Q25 — Language of messages:** Should the language you choose when adding a guest control both their invitation page and their default WhatsApp message, while still allowing them to switch the page language?

➡️ Yes: Hebrew or English per guest, with editable message text and a language switch on the website.

---

❓ **Q26 — Dietary details:** Should the form collect dietary requirements separately for the guest and their companion, plus one optional note?

➡️ Yes: keep these optional and only show companion fields when they’re bringing someone.

## User

the link should not be forwardable - each link for every guest - with the ability to add a plus one

the 300 is not a hard limit - it all depends on the number of guests we will add in the system

you will not send one invitation to both - they will say plus one and if we want we will know that they selected this and we sould be able to ask them

change until 3 days before the wedding

Q23 yes

Q24 yes

Q25 yes - both the language of the website and the message

Q26 yes

## Assistant

Confirmed: each guest gets their own invitation with a plus-one option; there’s no hard guest limit. Responses close **three days before the wedding**. Hebrew/English controls both the page and message, and dietary details are collected separately for companions.

**A unique link can still be copied and forwarded.** To prevent another person from using it, we need verification beyond the link. Even verification can’t stop someone deliberately sharing their code, but it prevents access through forwarding alone.

❓ **Q27 — Protecting the invitation:** Should guests verify access with a code sent to the phone number you registered before they can view or change their RSVP?

➡️ Yes: verify on first access from a new browser, then remember that browser. This adds a step and requires a code-delivery service, but a forwarded link alone won’t grant access.

---

❓ **Q28 — Companion names and duplicates:** Should selecting “plus one” require a companion’s name, visible in your dashboard, with possible duplicate names flagged for your review?

➡️ Yes: flag potential duplicates without automatically merging invitations. This helps catch someone who is both separately invited and listed as a companion.

---

❓ **Q29 — Asking about a companion:** Should you be able to open a personal WhatsApp conversation from the guest’s admin record to ask about their companion?

➡️ Yes: provide an editable prepared message. Keep that conversation in WhatsApp; you can record any resulting RSVP changes in admin.

---

❓ **Q30 — Exact cutoff:** Should editing close exactly **72 hours before the wedding’s configured start time**, using the wedding’s timezone?

➡️ Yes: show the deadline on the invitation. Afterward, guests can see their response and contact you; you can still make changes.

---

❓ **Q31 — Message rounds:** Should the default audiences be initial invitations to unsent guests, reminders to unanswered guests, and final details to confirmed attendees—with you reviewing and changing each selection?

➡️ Yes: support those three rounds, individual exclusions, and sending a test message to yourselves before a batch.

---

❓ **Q32 — Operational budget:** Are you comfortable paying for hosting, automated WhatsApp messaging, and phone verification if we use it?

➡️ Yes: choose a modest paid setup, establish the expected costs before implementation, and avoid building around an assumption that everything will be free.

## User

Q27 - every guesst will have a different url

Q28 - yes

Q29 - didnt understand the question

Q30 - no changes are allowed 72 hours before, people will still be able to see the invitaion - give an option to cancel the invitation if they need to

## Assistant

Every guest will have a different URL. **That identifies their invitation, but doesn’t prevent forwarding:** someone receiving a copied URL can open the same invitation.

Also confirmed: companion names are required, possible duplicates are flagged, and the invitation stays visible after the 72-hour cutoff.

❓ **Q33 — Unique URL without verification:** Shall we use each guest’s unique URL without a verification code, accepting that anyone holding that URL can access their invitation?

➡️ Yes: this keeps access simple. If preventing access through forwarded links is essential, we need phone verification.

---

❓ **Q34 — Contacting a guest:** My earlier question meant: should their admin record have a button that opens WhatsApp so you can personally ask something like, “Who is joining you?”

➡️ Yes: open a prepared, editable message; you press Send.

---

❓ **Q35 — Cancellation after the cutoff:** Within 72 hours of the wedding, should guests be unable to add attendees or change details, but still have a **“Cancel attendance”** button with a confirmation step?

➡️ Yes: keep the invitation visible, mark them as cancelled, update your attendee count, and highlight the cancellation in admin. Rejoining requires contacting you.

---

❓ **Q36 — Companion cancellation:** After the cutoff, should an attending guest also be able to cancel **only their companion**, while keeping their own attendance confirmed?

➡️ Yes: allow attendance reductions, while blocking additions and other edits.

---

❓ **Q37 — Sending and costs:** Two earlier decisions remain unanswered: should we support the three message rounds—initial invitation, unanswered reminder, and final details—and budget for hosting and official automated WhatsApp sending?

➡️ Yes: you review recipients before every batch, and we establish expected costs before choosing services.

## User

Q33 - yes
Q34 - yes
Q35 - yes
Q36 - yes
Q37 - dont care about the costs

## Assistant

Confirmed: unique links without verification; personal WhatsApp contact from admin; full or companion-only cancellation after the cutoff; and reviewed automatic message batches. Cost won’t drive the design.

A few remaining decisions cover messaging, recovery, and daily use:

❓ **Q38 — WhatsApp sender:** Should automated invitations come from a dedicated wedding WhatsApp number, while personal follow-ups can come from your own phones?

➡️ Yes: use a dedicated sender for automation and include your personal contact details on the invitation.

---

❓ **Q39 — Late cancellations:** Should both of you receive an email when someone cancels within the final 72 hours, alongside a prominent notice in the dashboard?

➡️ Yes: late cancellations need your attention without requiring you to keep checking admin.

---

❓ **Q40 — Replacing a companion:** Before the cutoff, should guests be allowed to change their companion’s name and dietary details themselves?

➡️ Yes: allow changes until the deadline and keep a history you can inspect. Afterward, only attendance reductions are allowed.

---

❓ **Q41 — Login recovery:** Should you each have your own username and password, with password recovery through your respective email addresses?

➡️ Yes: two accounts, equal permissions, no public admin registration.

---

❓ **Q42 — Managing wedding details:** Should the admin section let you edit the date, times, address, navigation links, and Hebrew/English invitation text?

➡️ Yes: make these editable. Require an explicit confirmation when changing the wedding time because it can also change the RSVP cutoff when the cutoff is relative to the wedding time; changing details won’t automatically send messages.

---

❓ **Q43 — Final guest list:** Should you be able to export attendees, companions, dietary requirements, and RSVP status to a spreadsheet for the venue?

➡️ Yes: support export even though guest entry stays entirely manual. Include automatic database backups so entered guests and responses can be recovered.

## User

Q39 - Q41 do not matter
Q42 - not everything will be editable - only the reasonable stuff for the user - the message, language and if they are in the automatic send
Q43 - yes

## Assistant

Understood. We’ll leave notifications, companion replacement rules, and login recovery out of further discussion.

Admin editing will focus on guest details and messaging: name, phone number, plus-one permission, language, custom message, and inclusion in automatic sending. Wedding content will be configured during development. Spreadsheet export is included.

❓ **Q44 — WhatsApp sender:** Should automated messages come from a dedicated wedding number, with personal follow-ups sent from your own WhatsApp?

➡️ Yes: that’s my recommendation. Otherwise, tell me which existing number you want to use; we’ll check its integration options before implementation.

The agreed guest flow is: **personal invitation link → RSVP for themselves and optional named companion → editable response until the RSVP cutoff → cancellation only afterward.** The invitation remains visible throughout.

Your admin dashboard will show unanswered, attending, declined, and cancelled invitations; companion details and potential duplicates; message failures; and reviewed sending batches.

Once we settle the sender, does this describe the website you want, or is there a specific guest or admin experience still missing?

## User

Q44 - yes

## Assistant

Agreed: automated messages will use a dedicated wedding WhatsApp number; personal follow-ups can use your own phones.

We’ve settled the scope:

- **Guests:** unique invitation link, Hebrew/English, RSVP with optional named plus one, dietary requirements, saved-response display, Google Calendar, Waze, and address.
- **Changes:** editable until the RSVP cutoff; afterward, only full or companion cancellation. Invitation stays visible.
- **Admin:** two password-protected accounts, manual guest entry, guest/message settings, RSVP counts, duplicate-companion flags, and spreadsheet export.
- **Messaging:** custom messages, selected automatic batches, per-guest exclusions, personal WhatsApp contact, and failed-message tracking.
- **Access:** no guest verification; a forwarded link can access the original invitation.

Does this capture our shared understanding so we can move on to the implementation plan?

## User

go over everything and summarize

## Assistant

You’re building a private wedding invitation and RSVP website for you and your fiancé. Around **300 people will receive invitations**, but that’s an estimate, not a system limit. This serves your wedding only.

**Guest experience**

- Each guest receives a unique, randomly generated invitation URL.
- No guest account or phone verification. The URL identifies the invitation; anyone receiving a forwarded copy can access it.
- Hebrew or English is selected when you add the guest and used for both their page and message.
- The invitation shows wedding details, address, Waze directions, and Add to Google Calendar.
- Guests can accept or decline and add one companion if permitted.
- A companion’s name is required. Dietary requirements are collected separately for both people, with an optional note.
- Returning guests can see their saved response.

**Response changes**

- Guests can edit their response until the **RSVP cutoff**. The cutoff is set in code, either as a number of hours before the wedding (such as 72) or as a fixed time (such as the start of March 8).
- After that, they can cancel their entire attendance or just their companion.
- Other guest edits and additions are blocked after the cutoff.
- The invitation remains visible.
- You can record and update responses through admin, including answers received by phone or WhatsApp.

**Your admin dashboard**

- You and your fiancé have separate username/password accounts.
- Add guests individually; no spreadsheet import.
- Manage names, phone numbers, plus-one permission, language, custom messages, and inclusion in automatic sending.
- See unanswered, attending, declined, and cancelled invitations.
- Track invitation recipients separately from confirmed attendees, including companions.
- View companion names and flag possible duplicates for review.
- Open WhatsApp from a guest record to contact them personally.
- Export the guest list, responses, companions, and dietary details to a spreadsheet.

Each recipient has their own invitation. Listing someone as a companion won’t automatically merge or remove that person’s separate invitation.

**WhatsApp messaging**

- Use a dedicated wedding number for automated messages.
- Support roughly two or three rounds: initial invitations, reminders to unanswered guests, and final details for attendees.
- You select and review recipients before sending each batch.
- Support personalized messages and individual exclusions from automation.
- Track failed messages and allow correction, retry, or manual follow-up.
- Personal follow-ups can come from your own phones.
- Cost is not a deciding constraint; automated sending will use the official WhatsApp integration.

**What is editable**

Admin controls focus on guests and messaging. Wedding design and event content will be configured during development, rather than providing a general website editor.

**Backend and database**

One application with guest pages, protected admin pages, a backend, and a database is sufficient. It needs to store invitations, phone numbers, random invitation tokens, companion details, responses, message history, and admin accounts. Tokens should be independent of phone numbers—not Base64-encoded phone numbers.

Notifications, companion replacement rules, and password recovery weren’t priorities for you, so their exact behavior remains unspecified. The actual wedding content, visual design, hosting, and WhatsApp account setup still need to be chosen.
