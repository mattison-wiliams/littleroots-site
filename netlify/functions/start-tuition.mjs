// Little Roots online enrollment for monthly tuition.
//
// The "Enroll now" button on the Enroll page sends families here. This makes a
// Stripe checkout page for them that:
//   - charges the rest of this month today ($24 for each class left, up to $74)
//   - saves their card
//   - charges $99 a month automatically on the 1st from then on
// The rest of the month is a plain payment. When it goes through, Stripe tells
// /stripe-webhook (also in this file), which sets up the $99 a month starting on
// the 1st. Doing it in two steps keeps Stripe from calling the days before the
// 1st "free" on the checkout page.
// If no classes are left this month, nothing is charged today and the first
// $99 charge is on the 1st. A sibling can be added at checkout for $49 a month,
// starting on the 1st (their first partial month is free).
//
// A second link, /autopay, is for current families who already paid for this
// month another way. It charges nothing today, saves their card, and starts
// $99 a month on the next 1st. It isn't linked on the site. The owner emails it.
//
// A third link, /book-trial, is the "Book a trial class" button. It makes a $15
// checkout page where the family picks their Wednesday (only Wednesdays they can
// still book: by 6 PM the night before). After paying, Stripe sends them to
// /trial-paid, which looks up the Wednesday they picked and shows it on
// trial-booked.html, where they fill out a short form and then sign the waiver.
//
// Families who hold a spot for a later month pay their first month ahead with a
// Stripe payment link the owner emails ("First Month of Tuition, Paid Ahead",
// which asks which month they're starting). When that payment goes through,
// /stripe-webhook sets up their $99 a month right away, with the first charge on
// the 1st after the month they paid for.
//
// It needs one setting in Netlify (Site configuration > Environment variables):
//   STRIPE_SECRET_KEY = a Stripe restricted key with "Checkout Sessions: Write",
//                       "Subscriptions: Write" and "PaymentIntents: Read"
// And in Stripe (Developers > Webhooks): an endpoint for
//   https://littleroots.school/stripe-webhook
// with the events checkout.session.completed, checkout.session.async_payment_succeeded
// and customer.subscription.updated.
//
// Families cancel on their billing page (Stripe's customer portal, set up in the
// Stripe Dashboard). Stripe's cancel button always stops at the end of the month
// they've paid for. The rule is "cancel by the 15th to stop before next month", so
// when a family cancels after the 15th, /stripe-webhook moves their last day one
// month later (see applyCancelRule below).
//
// No packages or build step. Netlify runs this file as is.

// Wednesdays with no class. Update each school year from the calendar.
const NO_CLASS_DATES = ["2026-12-23", "2026-12-30"];

// Stripe prices (from the Stripe Dashboard product catalog).
const PRICES = {
  monthly: "price_1TP8o0HbwRtHJfxFiqe0u0G4", // Little Roots Monthly Enrollment, $99 a month
  sibling: "price_1UlPTwHbwRtHJfxF0JFotOl5", // Sibling Monthly Tuition, $49 a month. Leave empty to hide the sibling option at checkout.
  restOfMonth: {
    // First Month of Tuition (shown at checkout as "Then $99 a month, charged automatically on the 1st.")
    1: "price_1UlXxOHbwRtHJfxFMe2odIuN", // $24, one class left
    2: "price_1UlXxgHbwRtHJfxFEHCDONZl", // $48, two classes left
    3: "price_1UlXyHHbwRtHJfxFVd4p23Da", // $74, three or more classes left
  },
};
const REST_OF_MONTH_DOLLARS = { 1: 24, 2: 48, 3: 74 };

// The $15 trial class (the same price as the trial payment link used with the old Jotform booking form).
const TRIAL_PRICE = "price_1TuzgDHbwRtHJfxFf5cEnnqG"; // Trial Class, $15, one per family
// Sign up by 6 PM the night before (Tuesday) to come that Wednesday, so the meeting
// spot email goes out in time. Used for both trial booking and Enroll now.
const SIGNUP_CUTOFF_HOUR = 18;
const TRIAL_CHOICES = 4; // How many Wednesdays to offer.

const TIME_ZONE = "America/Los_Angeles";
const EMAIL = "hello@littleroots.school";
const FIRST_MONTH = "first-month"; // Marks checkouts that need monthly tuition set up after paying.
const HOLD = "hold"; // Marks "hold a spot" payments from the payment link the owner emails.
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const WEBHOOK_EVENTS = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];
const SUBSCRIPTION_UPDATED = "customer.subscription.updated";
const CANCEL_BY_DAY = 15; // Cancel by the 15th (Pacific time) to stop before next month.

export default async (req) => {
  const url = new URL(req.url);
  const origin = url.origin;
  const path = url.pathname.replace(/\/+$/, "");
  if (path === "/stripe-webhook") return handleStripeEvent(req);
  if (path === "/trial-paid") return showTrialDate(url);
  const isTrial = path === "/book-trial";
  const isAutopay = path === "/autopay";
  const backLink = isAutopay ? `${origin}/` : isTrial ? `${origin}/register.html#trial` : `${origin}/register.html#enroll`;

  // New families start from the Enroll button (a form). Anything else goes back to the page.
  // The /autopay link is clicked from an email and the trial buttons are plain links, so they work as links.
  if (!isAutopay && !isTrial && req.method !== "POST") {
    return Response.redirect(backLink, 303);
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    console.error("STRIPE_SECRET_KEY is not set in Netlify.");
    return troublePage(origin, backLink);
  }

  try {
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: toFormBody(isTrial ? trialSettings(new Date(), origin) : checkoutSettings(new Date(), origin, isAutopay)),
    });
    const session = await response.json();
    if (!response.ok || !session.url) {
      console.error("Stripe said no:", response.status, JSON.stringify(session.error || session));
      return troublePage(origin, backLink);
    }
    return Response.redirect(session.url, 303);
  } catch (error) {
    console.error("Could not reach Stripe:", error);
    return troublePage(origin, backLink);
  }
};

export const config = { path: ["/start-tuition", "/autopay", "/stripe-webhook", "/book-trial", "/trial-paid"] };

// Everything Stripe needs to build this family's checkout page.
function checkoutSettings(now, origin, isAutopay) {
  const nowSeconds = Math.floor(now.getTime() / 1000);

  let today = pacificDate(now);
  let next = monthAfter(today);
  let firstOfNext = pacificMidnight(next.year, next.month);

  // Right before midnight on the last day of a month, start them in the new month
  // instead, so the 1st can't pass while they're still on the checkout page.
  // (For /autopay this window is only the last 40 minutes, so a family who
  // waits until late on the 31st still starts on the 1st that's coming.)
  const cutoff = isAutopay ? 40 * 60 : 2 * 3600;
  if (firstOfNext - nowSeconds < cutoff) {
    today = { year: next.year, month: next.month, day: 0 };
    next = monthAfter(today);
    firstOfNext = pacificMidnight(next.year, next.month);
  }

  // After 6 PM on a Tuesday it's too late to join the next morning's class, so
  // count classes (and the first class) from Wednesday on instead of from today.
  const countFrom = !isAutopay && isTuesdayAfterCutoff(now) ? { ...today, day: today.day + 1 } : today;

  const classesLeft = isAutopay ? 0 : classesLeftThisMonth(countFrom);
  const chargeToday = classesLeft > 0;
  const tier = Math.min(classesLeft, 3);
  const thisMonth = monthName(today);
  const firstBill = `${monthName(next)} 1`;
  const hasSibling = Boolean(PRICES.sibling);
  const source = isAutopay ? "autopay link" : "website";
  // The family's first class: the next class Wednesday they can still make. Shown on the
  // checkout page and on the welcome page after paying (enrolled.html?first=...).
  const firstClass = isAutopay ? null : nextClassWednesday(countFrom);

  let message;
  if (isAutopay) {
    message = `Nothing is charged today. Your $99 monthly tuition will charge automatically on the 1st, starting ${firstBill}.`;
    if (hasSibling) message += ` Have an enrolled sibling? Add them here too, at $49 a month each.`;
  } else if (chargeToday) {
    const dollars = REST_OF_MONTH_DOLLARS[tier];
    message =
      classesLeft <= 3
        ? `Today you pay $${dollars} for the rest of ${thisMonth}, which has ${classesLeft} ${classesLeft === 1 ? "class" : "classes"} left.`
        : `Today you pay $${dollars} for the rest of ${thisMonth}. That covers all ${classesLeft} classes, since your first month is never more than $74.`;
    message += ` After that, tuition is $99 a month, charged automatically on the 1st, starting ${firstBill}.`;
    if (hasSibling) message += ` Adding a sibling? Choose how many under Siblings joining in. Their $49 a month starts ${firstBill}, so the rest of ${thisMonth} is free for them.`;
  } else {
    message = `Nothing is charged today. Your $99 monthly tuition charges automatically on the 1st, starting ${firstBill}.`;
    if (hasSibling) message += ` Adding a sibling? Their $49 a month starts ${firstBill} too.`;
  }
  if (firstClass) message = `Your first class is ${firstClass.label}. ${message}`;
  message += ` Cancel anytime online. To stop before next month, cancel by the 15th. Questions? Email ${EMAIL}.`;

  const childName = {
    key: "childname",
    label: { type: "custom", custom: "Child’s name (and any siblings)" },
    type: "text",
  };

  // The same for both kinds of checkout page.
  const common = {
    custom_text: { submit: { message } },
    // An hour to finish, but always done at least 5 minutes before the 1st.
    expires_at: nowSeconds + Math.min(3600, Math.max(1800, firstOfNext - nowSeconds - 300)),
    success_url: isAutopay
      ? `${origin}/autopay-done.html`
      : `${origin}/enrolled.html${firstClass ? `?first=${firstClass.iso}` : ""}`,
    cancel_url: isAutopay ? `${origin}/` : `${origin}/register.html#enroll`,
  };

  if (chargeToday) {
    // Charge the rest of this month as a plain payment and save the card.
    // handleStripeEvent (below) sets up the $99 a month once it's paid.
    const custom_fields = [childName];
    if (hasSibling) {
      custom_fields.push({
        key: "siblings",
        label: { type: "custom", custom: "Siblings joining in" },
        type: "dropdown",
        dropdown: {
          default_value: "0",
          options: [
            { label: "None. Babies under 1 and older kids tagging along are free.", value: "0" },
            { label: `1 sibling, $49 a month starting ${firstBill}`, value: "1" },
            { label: `2 siblings, $98 a month starting ${firstBill}`, value: "2" },
            { label: `3 siblings, $147 a month starting ${firstBill}`, value: "3" },
          ],
        },
      });
    }
    return {
      ...common,
      mode: "payment",
      // Stripe's button wording can't be custom, and "Subscribe" isn't allowed on a
      // payment page, so the button says "Pay".
      submit_type: "pay",
      line_items: [{ price: PRICES.restOfMonth[tier], quantity: 1 }],
      customer_creation: "always",
      payment_intent_data: {
        setup_future_usage: "off_session",
        description: `Little Roots tuition, rest of ${thisMonth}`,
      },
      custom_fields,
      metadata: {
        kind: FIRST_MONTH,
        source,
        classes_left_this_month: String(classesLeft),
        first_bill: String(firstOfNext),
      },
    };
  }

  // Nothing today. Save the card and start billing on the 1st.
  const settings = {
    ...common,
    mode: "subscription",
    // Stripe's button wording can't be custom. "Subscribe" is the closest to "Enroll"
    // (the owner's choice, December 11, 2026).
    submit_type: "subscribe",
    line_items: [{ price: PRICES.monthly, quantity: 1 }],
    payment_method_collection: "always",
    subscription_data: {
      description: "Little Roots monthly tuition",
      metadata: { source },
      billing_cycle_anchor: firstOfNext,
      proration_behavior: "none",
    },
    custom_fields: [childName],
    metadata: { source, classes_left_this_month: String(classesLeft) },
  };

  if (hasSibling) {
    settings.optional_items = [
      {
        price: PRICES.sibling,
        quantity: 1,
        adjustable_quantity: { enabled: true, minimum: 0, maximum: 3 },
      },
    ];
  }

  return settings;
}

// The $15 trial class checkout page. The family picks their Wednesday here.
function trialSettings(now, origin) {
  const nowSeconds = Math.floor(now.getTime() / 1000);
  const options = trialWednesdays(now).map((w) => ({
    label: w.label,
    value: w.value,
  }));

  return {
    mode: "payment",
    submit_type: "book", // The button says "Book".
    line_items: [{ price: TRIAL_PRICE, quantity: 1 }],
    customer_creation: "always",
    payment_intent_data: { description: "Little Roots trial class" },
    custom_fields: [
      {
        key: "trialdate",
        label: { type: "custom", custom: "Which Wednesday?" },
        type: "dropdown",
        dropdown: { options },
      },
    ],
    custom_text: {
      submit: {
        message: `Class is 9:30 to 11 AM at McCollum Park in Everett. After you pay, you’ll fill out a short form about your child and sign our waiver, and I’ll email you the meeting spot before class. Questions? Email ${EMAIL}.`,
      },
    },
    metadata: { kind: "trial", source: "website" },
    expires_at: nowSeconds + 3600,
    success_url: `${origin}/trial-paid?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/register.html#trial`,
  };
}

// The next few class Wednesdays a family can still book (by 6 PM Pacific the Tuesday before).
function trialWednesdays(now) {
  const nowSeconds = Math.floor(now.getTime() / 1000);
  const today = pacificDate(now);
  const found = [];
  for (let d = 0; d < 120 && found.length < TRIAL_CHOICES; d++) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + d));
    const iso = date.toISOString().slice(0, 10);
    if (date.getUTCDay() !== 3 || NO_CLASS_DATES.includes(iso)) continue;
    const tuesday = new Date(date.getTime() - 86400000);
    const cutoff = pacificTime(tuesday.getUTCFullYear(), tuesday.getUTCMonth() + 1, tuesday.getUTCDate(), SIGNUP_CUTOFF_HOUR);
    if (nowSeconds >= cutoff) continue;
    const label = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(date);
    found.push({ label, value: iso.replace(/-/g, ""), iso });
  }
  return found;
}

// After a trial is paid, Stripe sends the family here. Look up the Wednesday they
// picked and show it on the next page. If anything goes wrong, the page still works without it.
async function showTrialDate(url) {
  const page = `${url.origin}/trial-booked.html`;
  const sessionId = url.searchParams.get("session_id") || "";
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !/^cs_(live|test)_\w+$/.test(sessionId)) return Response.redirect(page, 303);
  try {
    const session = await stripeApi(key, "GET", `checkout/sessions/${sessionId}`);
    const picked = session.custom_fields?.find((field) => field.key === "trialdate")?.dropdown?.value || "";
    if (session.metadata?.kind !== "trial" || !/^\d{8}$/.test(picked)) return Response.redirect(page, 303);
    const date = `${picked.slice(0, 4)}-${picked.slice(4, 6)}-${picked.slice(6)}`;
    return Response.redirect(`${page}?date=${date}`, 303);
  } catch (error) {
    console.error("Could not look up the trial date:", error.message);
    return Response.redirect(page, 303);
  }
}

// Stripe calls /stripe-webhook when a checkout finishes. For a family who just
// paid for the rest of the month, this sets up their $99 a month (and any
// siblings) starting on the 1st. It doesn't trust what was sent: it looks the
// checkout up in Stripe and only acts on a real, paid one from the Enroll button.
// Running it twice for the same checkout is safe (Stripe sometimes sends twice).
async function handleStripeEvent(req) {
  if (req.method !== "POST") return new Response("Nothing here.", { status: 405 });

  let event;
  try {
    event = await req.json();
  } catch {
    return new Response("Bad request.", { status: 400 });
  }
  if (event?.type === SUBSCRIPTION_UPDATED) return applyCancelRule(event?.data?.object?.id);

  const sessionId = event?.data?.object?.id;
  if (!WEBHOOK_EVENTS.includes(event?.type) || !/^cs_(live|test)_\w+$/.test(sessionId || "")) {
    return new Response("Nothing to do.");
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    console.error("STRIPE_SECRET_KEY is not set in Netlify.");
    return new Response("Not set up yet.", { status: 500 });
  }

  try {
    const session = await stripeApi(key, "GET", `checkout/sessions/${sessionId}?expand[]=payment_intent`);
    const kind = session.metadata?.kind;
    if ((kind !== FIRST_MONTH && kind !== HOLD) || session.payment_status !== "paid") {
      return new Response("Nothing to do.");
    }
    if (!session.customer || !session.payment_intent?.payment_method) {
      throw new Error("The checkout has no saved customer or card.");
    }

    const existing = await stripeApi(key, "GET", `subscriptions?customer=${session.customer}&status=all&limit=100`);
    if (existing.data.some((sub) => sub.metadata?.checkout_session === session.id)) {
      return new Response("Already set up.");
    }

    if (kind === HOLD) {
      await stripeApi(key, "POST", "subscriptions", heldSpotSubscription(session), `${HOLD}-${session.id}`);
      return new Response("Monthly tuition set up for a held spot.");
    }

    const siblingChoice = session.custom_fields?.find((field) => field.key === "siblings");
    const siblings = Math.min(Math.max(Number(siblingChoice?.dropdown?.value) || 0, 0), 3);
    const items = [{ price: PRICES.monthly, quantity: 1 }];
    if (siblings > 0 && PRICES.sibling) items.push({ price: PRICES.sibling, quantity: siblings });

    const subscription = {
      customer: session.customer,
      items,
      default_payment_method: session.payment_intent.payment_method,
      description: "Little Roots monthly tuition",
      metadata: { source: session.metadata.source || "website", checkout_session: session.id },
    };
    const firstBill = Number(session.metadata.first_bill);
    if (firstBill > Date.now() / 1000 + 60) {
      subscription.billing_cycle_anchor = firstBill;
      subscription.proration_behavior = "none";
    } else {
      // Only if Stripe's message arrived after midnight on the 1st. Then the
      // $99 is charged right away, which is when it was due anyway.
      console.error(`The 1st passed before ${session.id} was set up, so the $99 charges now.`);
    }

    await stripeApi(key, "POST", "subscriptions", subscription, `first-month-${session.id}`);
    return new Response("Monthly tuition set up.");
  } catch (error) {
    // Stripe tries again for a few days and emails the owner if this keeps failing.
    console.error(`Could not set up monthly tuition for ${sessionId}:`, error.message);
    return new Response(`Could not set up monthly tuition: ${error.message}`, { status: 500 });
  }
}

// A family canceled (on their billing page, or the owner canceled for them).
// Stripe stops a canceled subscription at the end of the month they've paid for.
// If they canceled after the 15th, move that one month later, so next month is
// their last. Like the checkout messages above, this looks the subscription up in
// Stripe itself instead of trusting what was sent here.
async function applyCancelRule(subscriptionId) {
  if (!/^sub_\w+$/.test(subscriptionId || "")) return new Response("Nothing to do.");
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    console.error("STRIPE_SECRET_KEY is not set in Netlify.");
    return new Response("Not set up yet.", { status: 500 });
  }
  try {
    const subscription = await stripeApi(key, "GET", `subscriptions/${subscriptionId}`);
    const change = cancelRuleChange(subscription);
    if (!change) return new Response("Nothing to do.");
    await stripeApi(key, "POST", `subscriptions/${subscription.id}`, {
      cancel_at: change.cancelAt,
      metadata: { cancel_rule: change.month },
    });
    return new Response("Canceled after the 15th, so next month is their last.");
  } catch (error) {
    // Stripe tries again for a few days and emails the owner if this keeps failing.
    console.error(`Could not apply the 15th rule to ${subscriptionId}:`, error.message);
    return new Response(`Could not apply the 15th rule: ${error.message}`, { status: 500 });
  }
}

// Works out whether the 15th rule changes this subscription's last day.
// Returns { cancelAt, month } if it does, or null if it doesn't.
function cancelRuleChange(subscription) {
  if (!["active", "trialing", "past_due"].includes(subscription.status)) return null;
  if (!subscription.cancel_at || !subscription.canceled_at) return null;
  // Only Little Roots monthly tuition.
  const prices = (subscription.items?.data || []).map((item) => item.price?.id);
  if (!prices.some((price) => price && (price === PRICES.monthly || price === PRICES.sibling))) return null;

  // When they canceled, in Pacific time. By the 15th, the end of this month stands.
  const asked = pacificDate(new Date(subscription.canceled_at * 1000));
  if (asked.day <= CANCEL_BY_DAY) return null;
  // Already moved for a cancel this month. This also means that if the owner moves
  // the date back herself (to let a family off the rule), it stays where she put it.
  const month = `${asked.year}-${String(asked.month).padStart(2, "0")}`;
  if (subscription.metadata?.cancel_rule === month) return null;

  // Only when it's set to end on the coming 1st (Stripe's end of the paid month).
  const next = monthAfter(asked);
  if (Math.abs(subscription.cancel_at - pacificMidnight(next.year, next.month)) > 36 * 3600) return null;

  // One month later, at the same time of day Stripe bills, so the last month is a full $99.
  const end = new Date(subscription.cancel_at * 1000);
  if (end.getUTCDate() > 28) return null;
  const later = Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, end.getUTCDate(), end.getUTCHours(), end.getUTCMinutes(), end.getUTCSeconds());
  return { cancelAt: Math.floor(later / 1000), month };
}

// A family who paid their first month ahead to hold a spot. Their $99 a month
// starts on the 1st after the month they picked, so that month isn't charged twice.
// Stripe calls the time before the first charge a "trial". The family never sees
// that word: they paid on a plain payment page, and there is no checkout page here.
function heldSpotSubscription(session) {
  const picked = session.custom_fields?.find((field) => field.key === "startmonth")?.dropdown?.value;
  const startMonth = MONTHS.indexOf(picked) + 1;
  if (!startMonth) throw new Error("The payment has no starting month.");
  const paidOn = pacificDate(new Date(session.created * 1000));
  const first = { year: startMonth >= paidOn.month ? paidOn.year : paidOn.year + 1, month: startMonth };
  const billFrom = monthAfter(first);
  const firstBill = pacificMidnight(billFrom.year, billFrom.month);

  const subscription = {
    customer: session.customer,
    items: [{ price: PRICES.monthly, quantity: 1 }],
    default_payment_method: session.payment_intent.payment_method,
    description: "Little Roots monthly tuition",
    metadata: { source: "hold", checkout_session: session.id, first_month: `${monthName(first)} ${first.year}` },
  };
  if (firstBill > Date.now() / 1000 + 60) {
    subscription.trial_end = firstBill;
  } else {
    console.error(`The 1st passed before ${session.id} was set up, so the $99 charges now.`);
  }
  return subscription;
}

async function stripeApi(key, method, path, body, idempotencyKey) {
  const headers = { Authorization: `Bearer ${key}` };
  if (body) headers["Content-Type"] = "application/x-www-form-urlencoded";
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers,
    body: body ? toFormBody(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`Stripe said ${response.status}: ${data.error?.message || "no reason given"}`);
  return data;
}

// The next class Wednesday after today (not counting today), skipping NO_CLASS_DATES.
function nextClassWednesday({ year, month, day }) {
  for (let d = day + 1; d <= day + 70; d++) {
    const date = new Date(Date.UTC(year, month - 1, d));
    const iso = date.toISOString().slice(0, 10);
    if (date.getUTCDay() !== 3 || NO_CLASS_DATES.includes(iso)) continue;
    const label = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(date);
    return { iso, label };
  }
  return null;
}

// Classes after today (not counting today) in today's month, Pacific time.
function classesLeftThisMonth({ year, month, day }) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  let count = 0;
  for (let d = day + 1; d <= daysInMonth; d++) {
    const date = new Date(Date.UTC(year, month - 1, d));
    const isWednesday = date.getUTCDay() === 3;
    if (isWednesday && !NO_CLASS_DATES.includes(date.toISOString().slice(0, 10))) count++;
  }
  return count;
}

// True from 6 PM Pacific on a Tuesday until midnight.
function isTuesdayAfterCutoff(now) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday").value;
  const hour = Number(parts.find((p) => p.type === "hour").value);
  return weekday === "Tue" && hour >= SIGNUP_CUTOFF_HOUR;
}

function pacificDate(now) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

function monthAfter({ year, month }) {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}

// Midnight Pacific time on the 1st of the given month, in seconds (what Stripe wants).
function pacificMidnight(year, month) {
  return pacificTime(year, month, 1, 0);
}

// A given hour on a given day, Pacific time, in seconds.
function pacificTime(year, month, day, hour) {
  for (const offsetHours of [8, 7]) {
    const guess = new Date(Date.UTC(year, month - 1, day, hour + offsetHours));
    const shown = new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE,
      hour: "numeric",
      hourCycle: "h23",
    }).format(guess);
    if (Number(shown) === hour) return Math.floor(guess.getTime() / 1000);
  }
  return Math.floor(Date.UTC(year, month - 1, day, hour + 8) / 1000);
}

function monthName({ year, month }) {
  return new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 15))
  );
}

// Stripe takes form-style fields, like line_items[0][price]=...
function toFormBody(value, prefix = "", out = new URLSearchParams()) {
  if (value === undefined || value === null) return out;
  if (Array.isArray(value)) {
    value.forEach((item, i) => toFormBody(item, `${prefix}[${i}]`, out));
  } else if (typeof value === "object") {
    for (const [k, v] of Object.entries(value)) toFormBody(v, prefix ? `${prefix}[${k}]` : k, out);
  } else {
    out.append(prefix, String(value));
  }
  return out;
}

// Shown if something goes wrong, so a family is never stuck on a blank page.
function troublePage(origin, backLink) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex">
  <title>Enrollment hiccup | Little Roots Forest School</title>
  <link rel="stylesheet" href="${origin}/css/style.css">
</head>
<body>
  <main id="main-content">
  <section class="hero">
    <div class="container">
      <h1>Sorry, something went wrong.</h1>
      <p class="subtitle">Online payment isn&rsquo;t working right this minute. Please try again in a little while, or email <a href="mailto:${EMAIL}">${EMAIL}</a> and I&rsquo;ll get you set up.</p>
      <a href="${backLink}" class="btn">Go back</a>
    </div>
  </section>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
