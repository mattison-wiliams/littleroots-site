# Little Roots School website

Simple static HTML/CSS site hosted on Netlify. Netlify publishes whatever is on the `main` branch.

## Working with the site owner

- The owner is not a developer. Explain what changed in plain, friendly English, with no code or jargon.
- When asked to make a change, just make it. When done, summarize what changed, then save it (commit and push to the working branch) without publishing.

## Publishing (Netlify credits)

- Every push to `main` is a Netlify production deploy, and each one uses credits from a limited monthly allowance. In September 2026 the credits ran out from publishing after every small edit.
- Do not push to `main` after each change. Save changes on the working branch and publish only when the owner says "publish" (or clearly asks for it to go live). Then publish everything in one push to `main`.
- After each change, remind the owner in one short line that it's saved but not live yet, and to say "publish" when they're ready.
- Changes that don't affect the website itself (like edits to this file or the redesign notes) can go to `main` with `[skip netlify]` in the commit message, so Netlify doesn't build or use credits.
- Keep it simple. Do not add frameworks, build tools, or dependencies.

## Writing style for site text

- Do not use dashes (– or —) to break up sentences, or semicolons, in visible text. Use commas, colons, periods, or "to" for ranges. Hyphens in normal hyphenated words are fine (like "hands-on" or "Washington-licensed").
  - Exceptions the owner chose to keep: the class time "9:30–11:00 AM" in the footer, and product names that include a dash on the Gear Guide page.
  - The dash the owner dislikes is the em dash (—). A plain hyphen like "K-8" is fine. Do not flag "K-8" or treat it as a dash problem.
- Words for the adult who comes to class: use "you" when talking to the parent reading the page, "parent or caregiver" for rules (like who has to stay), and "parents and caregivers" in search and link preview descriptions. "Grown-ups" (with the hyphen) is allowed in playful spots, like the question of the day.
- November 2026: the owner chose to remove the prorated example prices ($74, $49) from the Enroll page and FAQ. The site just says the first month is prorated, and families see the exact amount on the checkout page before paying (she used to email it, until December 11, 2026). Do not add the examples back. A full December 2026 is $74 (three classes, break December 23 and 30), shown in the December box on the Enroll page. Families who start partway through any month pay $24 for each class left. The owner does not want specific partial-month examples on the site.
- November 20, 2026: almost every family starts with a trial, so the Enroll page order is: intro, "Start With a Trial Class", "Choose How to Pay" (renamed "Tuition" on December 9, 2026, when only the Monthly card was left; How to pay is in the Monthly card), "Ready to Enroll?", then "After You Enroll". November 27, 2026: the owner added a button near the top that jumps to enrolling, then moved "Ready to Enroll?" back below the payment options, toward the end. December 11, 2026: "Ready to Enroll?" now has the "Enroll now" checkout button (see "Online enrollment" below), and the top button reads "Already know you're joining? Skip ahead and enroll now." and links to `#enroll`. The top of the page says when and where class meets and that a parent or caregiver stays.
- Prorating math, for reference (updated November 20, 2026 by the owner): $24 for each class left in the first month, up to $74. One left is $24, two left is $48, three or more left is $74. The older $49 figure for two classes is no longer used.
- November 20, 2026: the owner said that after a $15 trial class, the rest of that month is "$24 for each class left, up to $74." This wording is in the "Start With a Trial Class" section of the Enroll page and the FAQ trial answer. The $15 trial does not count toward tuition.
- November 22, 2026: the homepage tuition box has a line under the price: "December is $74 because we have three classes. See why" (links to the December box on the Enroll page). Remove it in early January 2027, when monthly is back to $99.
- Monthly tuition bills on the 1st of each month.
- Babies under 12 months: $49 a month when joining on their own, free with a paid sibling (FAQ).
- December 10, 2026: babies 12 months and older who come with a sibling are $49 a month, even if they'd ride in a carrier (the owner says they're ready to play with their peers). The FAQ "Can I bring my baby?" answer says so.
- December 10, 2026: the FAQ has a medical credit question (`#medical-credit`) right after "What if we miss a week?": $24 credit per class missed because a medical condition makes some weather unsafe, term pass credit comes off the next pass. There is no year pass, so do not mention one. The missed-week answer and the refund answer ("Medical credit:" line) point to it.
- Bug spray and sunscreen wording: say "apply before you arrive", not "if you use" (owner's choice, December 10, 2026).
- December 9, 2026: the Winter pass came off the site and the Jotform enrollment form (its "Enrollment Option" now has only monthly), because after the December 9 class monthly became the better deal for new families ($222 vs $229). The owner felt it was too early to sell the Spring pass, so for now Monthly is the only card on the Enroll page (`pay-options--single`), and the Enroll page "Planning ahead?" box and the FAQ term pass answer say "Spring passes go on sale in February." When Spring goes on sale: make a Spring-only $269 Stripe payment link like the Winter one (the existing Spring/Summer/Fall link starts with a $129 sibling in the cart, so a family would see $398), add a Spring card next to Monthly (remove `pay-options--single`), add the Spring choice back to the Jotform "Enrollment Option", and pause monthly families' tuition March through May when they switch. The paragraph below still describes how the Winter pass worked.
- December 9, 2026: the owner wants the December pricing explained in the FAQ only, not pushed everywhere. Do not delete pricing info like this without asking: families need to know how it works, and it is useful again next year. The FAQ cost answer says "December is $74 because it has three classes, with two weeks off for winter break." (December 11, 2026: the owner had "This" and the specific break dates taken out so the line works next year too. It no longer needs updating in January.) The Enroll page December box, the Enroll page "Planning ahead?" line (it did not fit there), and the homepage line under the price were all taken off on purpose. Do not add them back. The "up to $74" first-month cap lines stay.
- December 9, 2026 Enroll page cleanup (the owner had heard it was confusing): the payment section heading is "Tuition", the Monthly card says the first month is "$24 for each class left, up to $74" and "I'll email you a payment link for your first month, and after that, tuition charges automatically on the 1st of each month", "After You Enroll" has a step 3 "Pay your first month", the "Planning ahead?" box explains what a term pass is, and the referral line reads "Refer a friend who enrolls, and you'll get $25 off your next month." The owner wants tuition to be automatic. As of December 9, 2026 only 2 families had active automatic billing in Stripe (2 more paused, 21 canceled). December 11, 2026: she brought it up herself and asked for Netflix style sign-up, so the Enroll page now has online enrollment with automatic billing (see "Online enrollment" below). The "I'll email you a payment link" wording and the "Pay your first month" step are gone on purpose. Moving the current families onto automatic billing is a separate job she has not asked for, so do not push it.
- December 9, 2026: the themes question on Home and Enroll reads "What are the themes this winter?" so January themes can be added under it. The Stations page heading is "Upcoming Themes".
- Use "a month" for prices (for example "$99 a month"), not "/month" or "per month".
- Ages are written "ages 1 to 3".
- Grade ranges are written "K to 8" (also "K to 5", "K to 3", and so on) to stay consistent across the site, even though "K-8" isn't against the style rules.
- Pricing is $99 a month. The only term pass offered right now is Winter (December 2, 2026 to February 24, 2027): $229, nonrefundable, sibling $109. Siblings are otherwise $49 a month. Older siblings tag along free, or pay the $49 sibling price if they join in fully with their own materials. Spring, Summer, and Fall passes are $269 (sibling $129). Their dates and prices are listed on the Register page for planning, but only the Winter pass has a payment button for now. There is no longer any bundle. Monthly families who switch to the Winter pass pay for it on the Enroll page, and their monthly tuition is paused December through February. November 27, 2026: the owner had the "by November 27" deadline removed from the FAQ. Do not add it back. Winter pass families who sign up by Friday, November 20 get a winter play kit (moved from November 18), handed out at Gratitude morning on November 25. The Winter savings is $43 (monthly for winter is $272: $74 for December with three classes, then $99 for January and February). November 20, 2026: the owner removed the free November 25 class for new Winter pass families (new families can use the $15 trial for that class) and the "December 2 last day for new families" line. Do not add these back. The Winter pass stays up until monthly becomes the better deal, then it switches to the Spring pass. The Enroll page Winter card is kept short (dates, $272 monthly comparison, pay first, then new families fill out the enrollment form. The owner wants Winter pass families to pay before the form so they commit right away, siblings $109) and links to the FAQ term pass answer (faq.html#term-passes) for switching from monthly and other details. The play kit line is on the card only through November 20, 2026. Remove it on November 21.
- Avoid online shop phrasing like "enroll and pay right on this page" or "handled securely". The owner said it sounds like AI and every online store (December 11, 2026). Say it plainly, the way she'd say it to a parent.
- Refer to the owner's child as "my daughter" on the site, not by name.
- Parent testimonials are quoted word for word. Do not edit or flag their wording.
- Do not mention the preschool plans anywhere on the site. They are not public yet.
- The header name is "Little Roots School" on purpose, ahead of a planned preschool rebrand. Do not flag it as inconsistent with "Little Roots Forest School" elsewhere.

## Online enrollment (December 11, 2026)

- The owner wanted families to sign up and pay themselves, like Netflix, instead of her emailing payment links and setting up "free trials" by hand in Stripe to get billing onto the 1st.
- How it works: the "Enroll now" button on the Enroll page (a small form, `#enroll`) posts to `/start-tuition`, which is `netlify/functions/start-tuition.mjs` (one plain file, no packages, no build step). It makes a Stripe checkout page and sends the family there. After paying they land on `enrolled.html` (noindex, not in the sitemap), which sends them to the Jotform enrollment form as the last step. If anything fails, the family sees a "please email me" page.
- What it charges (Pacific time, classes after today in this month, not counting today): 1 left is $24, 2 left is $48, 3 or more left is $74, then $99 a month on the 1st. No classes left means nothing today and $99 on the 1st. The owner chose (December 11) to keep $74 even when a family signs up before a month's first class ("not a bad CAC"). Note for late February: Winter pass families who wait until March 1 or 2 to sign up get March for $74.
- Siblings: $49 a month, added at checkout as an optional item, starting on the 1st. The owner chose (December 11) to make a sibling's first partial month free. The Enroll page Monthly card and FAQ sibling answer say so.
- Stripe setup: a charge today uses Stripe's trial setting only to start the $99 on the 1st (Stripe won't allow "no proration" with a one-time charge). Nothing today uses a billing anchor on the 1st instead. Stripe needs 48 hours for the trial way, so within two days of the 1st nothing is charged today. A family who signs up the day before a month's last Wednesday (like March 31, 2027) gets that class free. Fine by design.
- Prices used (in the PRICES list at the top of the function): $99 a month `price_1TP8o0HbwRtHJfxFiqe0u0G4` (Little Roots Monthly Enrollment), and the existing one-time $24 (Little Roots Single Class), $48 and $74 (Prorated Enrollment 2 and 3 classes). The sibling price is empty until the owner makes a $49 a month "Sibling Monthly Tuition" product in Stripe. Then put its price ID in `PRICES.sibling`. The page already says siblings can be added at checkout, so do this before publishing.
- Current families: `littleroots.school/autopay` (same function, works as a plain link because the owner emails it) charges nothing today, saves the card, and starts $99 a month on the next 1st, with the same optional sibling item. After paying they land on `autopay-done.html` (noindex). It is not linked anywhere on the site. Made December 11, 2026 for monthly families who paid December with a one-time link. They need to use it before January 1, because anyone who uses it after the 1st starts on the following 1st and that month is unpaid. Do not send it to Winter pass families until late February (it would bill them on the next 1st), or to the 2 families already on automatic billing.
- The checkout button wording: the owner wanted it to say "Enroll" (December 11, 2026). Stripe does not allow custom button words, and in subscription mode only "pay" or "subscribe" are allowed, so the function uses `submit_type: "subscribe"`. The default read "Pay and start trial" because of the trial setting. Stripe still labels the wait until the 1st a "trial" (its docs confirm a one-time charge plus billing on the 1st is only possible that way in one checkout). The owner chose to keep this setup and explain it in the note above the button ("If you see the word "trial" on this page, don't worry. Stripe uses that word for the days before your autopay starts on the 1st." Her wording.). The no-trial alternative is a bigger rebuild (charge the first month as a plain payment, then create the subscription from a Stripe webhook), so only do it if she asks.
- Needs `STRIPE_SECRET_KEY` in Netlify environment variables: a Stripe restricted key with only "Checkout Sessions: Write". Netlify only picks it up on the next publish.
- Update `NO_CLASS_DATES` in the function when a new school year calendar comes out (2026 to 2027 is only December 23 and 30).
- The Claude Stripe connector can read the live account and write only in test mode (live writes were refused December 11). Test changes in test mode first.
- December pricing: automatic billing charges $99 on December 1, but December is $74. Each November, remind the owner to give every family on automatic monthly billing a $25 credit in Stripe before December 1 (a customer balance credit comes off their next bill on its own). That is how she did it in December 2026. Include families who enrolled through the website in November, since their first $99 also lands on December 1.
- The $99 product's description in Stripe still said "Thursdays" on December 11. The owner was asked to change it to Wednesdays, since checkout shows it.
- Follow-up not done yet: the Family Handbook page 27 "Payment" row still says monthly families get their payment link in the welcome email.

## Weather and safety wording (December 8, 2026)

- Cancel and change-of-plans rules: lightning or thunder (cancel, or head out early if it starts in class), hail, AQI 101 or higher, heat index 100°F or higher (cancel or shorten), wind chill 20°F or colder (cancel or shorten), steady wind 25 mph or more for an hour or longer during class (cancel), gusts forecast 35 mph or higher (cancel or change plans), heavy snow or ice, Everett Public Schools closed "for weather" (not "for snow or ice", so holiday closures don't confuse people). Notice by 7 AM at the latest. Makeups are free "whenever we can", not guaranteed. The owner does not want a rule to always skip the nature walk, she decides by what the forest is doing.
- These rules are a table in the FAQ (`#when-we-cancel`) and on handbook page 19. Keep the two in sync. The handbook table is a real tagged table so screen readers can read it.
- The owner compared her policies with another forest school's handbook. Her wording must stay her own: never copy their sentences or rules. Her handbook risky play and risk assessment sections are hers, do not rewrite them. The FAQ answers on risky play, ticks, and bees and wasps are short summaries of her handbook plus Washington State Department of Health tick advice.
- Handbook edits are done directly in the PDF, keeping it tagged for screen readers. The font in the PDF only has the letters already used, so a new word with a missing letter needs rewording.
- The owner carries specialized tick removal tweezers to class. The FAQ tick answer and handbook page 16 say so.
- Do not put the exact meeting spot or its directions in the handbook or on the website, for safety. Exact directions go in the welcome email and the emergency plan, and the handbook only says they are in the plan. Handbook page 14 has the red ribbon boundary, and page 20 has the plan for a child who can't be found (one adult watches the parking lot exits, one adult down each of the two paths, everyone else stays put, call 911 after 2 minutes). The emergency room is Providence Everett Emergency Services at 1700 13th St (checked December 8, 2026 on Providence's site). The head count line was taken out of the Nature Walks precautions because the owner doesn't do one.
- The handbook Crown Celebrations list keeps November 18 on purpose (it shows the yearly cycle). Do not remove it.
- December 8, 2026 handbook cleanup (now 29 pages): the "Questions You Probably Have" section is gone, including its table of contents entry. The owner did not want three random questions. The age answers now live in the Pricing & Enrollment table on page 27 as an "Ages" row (12 months to 3 years, 10 or 11 month babies who sit independently can email, three year olds stay until their fourth birthday), and the Siblings row says babies under 12 months are free with a paid sibling or $49 a month on their own. Page 29 ends with "Any other questions? Email me or see our FAQ" and the sign-off. Do not add Q&As back. The FAQ is the one place for questions.
- December 8, 2026: the FAQ has one combined answer, "What ages can join?" (12 months to 3 years, three year olds welcome until their fourth birthday, babies at 10 or 11 months can reach out, $49 a month for babies under 12 months on their own, free with a paid older sibling). It replaced two separate questions on purpose. Do not split it back out.
- December 8, 2026: the handbook What to Bring page (15) no longer has an "Optional but Nice to Have" section. The owner said the blanket is needed in winter and is already in the list as "A picnic or outdoor blanket to sit on at snack". Do not add an optional list back.
- There is no waitlist. The owner said so on December 8, 2026. The old handbook answer and the "What if spots are full?" FAQ answer both promised one, so both were reworded: class is limited to 15 families, and families can join the email list or follow Instagram to hear first when a spot opens. Do not add waitlist wording back.
- Handbook page 14 keeps "Our boundary" (the red ribbon). The plan for a child who can't be found now lives on page 20 under "If your child gets hurt". Page 20 and page 21 had repeated lines (responsible for your child, nut-free snacks, a second first aid paragraph), and those were cut on purpose.
- Handbook risk assessment: the "Benefits" paragraphs were shortened on pages 21 to 25 so each risk card fits on one page. Page 22 says families can spread out on the trail, but each parent stays with their own child the whole way.
- Handbook wording: AI-sounding lines were reworded on pages 3, 5 to 9, 12, and 13 (for example "That's the work.", "pretty magical thing", "more than just", "Here's what we do"). Check new handbook text against the banned list above and against the brand kit voice rules (no em dashes, no semicolons, say "enroll" to families).
- The words "quietly", "land", "carrying", and "say out loud" are only a problem when they sound like an AI habit. Literal uses are fine (for example "sitting quietly" on the FAQ, "carrying sticks", a child who can land safely). Do not flag those.
- Optional follow-ups the owner has not asked for yet: write "www.littleroots.school" in print pieces like the handbook, and say "enroll" instead of "registration form" in the handbook.

## Writing tells to avoid

The owner dislikes these AI writing habits. Avoid them in site text and in anything written for the owner (emails, captions, drafts).

- "That's the point." and any "that's the..." phrasing
- "It's not X, it's Y."
- "More than just..."
- "At the heart of..."
- "A place where..."
- "Whether you're..."
- "That's where..."
- "Here, we..."
- "We don't ___, we ___."
- Too many lists of three
- Strings of short, punchy sentences
- Polished brand manifesto language
- Fake emotional conclusions
- Neat rhetorical reversals and overly symmetrical sentences
- Made up sayings or clever closing lines
- Generic words: "intentional," "meaningful," "thoughtfully curated," "foster," "cultivate," "empower," "nurture"
- Em dashes

Exception the owner chose to keep: "That's where my love of early childhood first took root" in the About page story. Do not flag it.

## Homepage hero line

- The line under "Kids being kids in the forest." changes each season. It pairs one real moment from the trail with one real messy moment from the stations, taken from that season's lesson plans. Avoid lists of three.
- Current (winter 2026 to 2027, written by the owner on December 11, 2026): "This winter we're learning how forest animals get ready for the cold, from gathering food to tucking into their dens, and stomping through every puddle we find." Use her wording as written. Do not swap it without her.
- Earlier lines, for reference: fall 2026 was "This fall we're watching the forest change, from the first yellow leaves to the mushrooms that come up after the rain." On November 19 the owner tried a late fall version ("This time of year we're bundled up and stomping through puddles...") but held off. The puddles part went into the winter line.

## Photos

- Always strip hidden photo data (location, date, phone model) before adding a photo to the site.
- Resize and compress photos so pages stay fast, and save them as .jpg in the `images` folder with simple lowercase names.
- Write a short, descriptive alt text for every photo.
- Check how the photo is cropped on both phone and computer screen sizes.
- Do not re-compress the existing banner photos to make pages faster. It was tried and made them blurry.
- December 11, 2026: a stream photo of a toddler in a yellow rain suit was tried on the homepage under Nature Walk, but the owner felt it looked a little intense because no adult was in the frame (his mom was right behind him). She sent a better one with an adult visible (`stream-with-grown-ups.jpg`). It sits in a "Why We Let Kids Take Risks" section on the Approach page (`#risky-play`), with the caption "The little one in yellow had his mom right behind him, just out of the photo." (the owner wanted it to say the younger child had an adult with him, since families would wonder). That section is built from the FAQ risky play answer and the handbook's "Why We Let Kids Take Risks" page, so keep them in agreement. The research paragraph links to its source, Brussoni and others, "What is the Relationship between Risky Outdoor Play and Health in Children? A Systematic Review" (2015, 21 studies, free full text at pmc.ncbi.nlm.nih.gov/articles/PMC4483710). Its "play at height" finding rests on a single study (heights were not tied to more or worse fractures). Keep stream photos off the homepage unless she asks. The site has no written rules for stream play, so do not invent any.

## Dates that go stale

- Weeks that have passed come out of the themes lists on the Home, Enroll, and Stations pages. On November 27, 2026 the owner had the November 25 lines removed there and from the FAQ and Stations text. The question on Home and Enroll now reads "What are the themes this winter?" (December 9, 2026), so rename it when the season changes.
- The FAQ entry "What are the important dates for 2026 to 2027?" needs the new year's dates when the next calendar comes out.

## Accessibility

- November 27, 2026: added an Accessibility page (`accessibility.html`). It is linked at the end of the footer link row on every page, so any new page needs that footer link too, plus the "Skip to main content" link and one `<h1>`.
- The page makes promises to visitors, so keep them true: photos have alt text, every page has the skip link and headings in order (no skipped levels), links that open a new tab have the hidden "(opens in new tab)" note (`<span class="sr-only">`), the menus and buttons work with a keyboard, and nothing scrolls sideways on phones.
- The page also says the sign-up forms are made by Jotform and that anyone who has trouble with a form can email, and the owner will email them the form to fill out (that is how she registers them in that case). It also says the 2026 to 2027 calendar PDF may not read well in a screen reader. The calendar PDF is not set up for screen readers (the family handbook is). The FAQ entry "What are the important dates for 2026 to 2027?" (`#important-dates`) is the plain text version of the calendar's Key Dates, so keep it in sync when dates change and update it each school year. If the calendar is remade as a tagged PDF, update that line on the Accessibility page.
- December 7, 2026: the email list sign-up is no longer a Jotform. The owner did not want the free Jotform branding and wanted it to match the site. It is now a form built into the footer of every page (named `email-list`, name and email only, `js/signup.js` sends it without leaving the page). Netlify Forms collects the answers (free on credit plans per Netlify's docs as of April 2026), so the sign-ups show up in the Netlify dashboard under Forms, with a CSV download. The old Jotform email list form (262151832764054) was left untouched in her Jotform account and is not linked from the site. The owner wants only name and email, and she asks for more info herself later, so do not add age or day questions back. Netlify only spots the form when the site is published. December 11, 2026: the owner sent a test sign-up after publishing, so this is done. The Accessibility page now says only the trial class and enrollment forms are Jotform.
- November 27, 2026: the owner confirmed that the Jotform forms linked from the site (trial booking and enrollment, plus the email list until December 7, 2026) show Jotform's "Accessibility Enabled Form" badge, and the Accessibility page says the setting is on for both remaining Jotform forms. Any new Jotform form linked from the site needs Jotform's Form Accessibility setting turned on (with the badge shown) and should be run through Jotform's built-in accessibility check, or that statement stops being true. The liability waiver families sign by email is a separate Jotform Sign document ("Little Roots Waiver") and was not part of that check.
- When a link's words are vague or repeated but it goes somewhere different (like "try your first class for $15" that goes to the Enroll page instead of the booking form), add hidden screen reader text with `<span class="sr-only">` instead of changing the visible words.
- Do not flag the repeated "Enroll" links. They all go to the same page, which is fine. Do not flag the round arrow at the bottom right of long pages as an empty "#" link. It is the "Back to top" button, it has a name, and it stays hidden until you scroll.
- For sage-green text on the cream background use `--sage-text`, not `--sage`. `--sage` is too pale to read (about 3 to 1).
- The FAQ search box has a darker green outline on purpose (the old pale one was hard to see).
- November 27, 2026: the owner approved a lighter touch on the banners. The green panel on the homepage hero, the dark gradients on the Approach, Stations, FAQ, and Enroll banners (computer size), and the "No experience needed" band were darkened a little, so all 76 spots where words sit on a photo pass the strict contrast check (before, about 20 fell short). When a banner photo or its gradient changes, check that the words still stand out, especially the small italic line under each title and the phone sizes. Ask the owner before darkening more.
- The calendar PDF circles Thursday, September 3, 2026 as the first class day, while every other class day is a Wednesday. It is probably a typo, so fix it the next time the PDF is remade.
- How the site was checked: the free axe-core checker run in a headless browser against every page at phone (390 px) and computer (1280 px) widths, from a scratch folder outside the project (never add it to the site). Text over photos needs its own check: hide the words and measure the pixels behind them.

## Before publishing

- Preview changed pages at phone and computer widths and make sure nothing scrolls sideways on phones.

## Tutoring page facts

- "5 years in public schools" is correct. It counts student teaching along with Centennial (2 years), subbing (1 year), and math intervention (1 year). Do not flag it as adding up to 4.
- The owner chose to keep "About me" where it is on the tutoring page (right after "What I tutor"). Do not suggest moving it lower.
- "What I tutor" uses one combined "K to 8" subject list on purpose, not separate elementary and middle school lines, because some middle schoolers still need phonics and reading support. Do not split it by grade.
- Example goals are split by readiness ("I can" goals, then SMART goals when the child is ready), not by grade. Do not add grade ranges back to them.
- "Sprocket" is a real science curriculum (from NCEE) the owner taught at Centennial. It is not a typo.
- The preschool line says "For three years" on purpose instead of years, because the owner left the preschool in winter and the Golden Apple came the next fall. Do not flag a timeline overlap.
