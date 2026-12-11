// Little Roots online enrollment for monthly tuition.
//
// The "Enroll now" button on the Enroll page sends families here. This makes a
// Stripe checkout page for them that:
//   - charges the rest of this month today ($24 for each class left, up to $74)
//   - saves their card
//   - charges $99 a month automatically on the 1st from then on
// If no classes are left this month, nothing is charged today and the first
// $99 charge is on the 1st. A sibling can be added at checkout for $49 a month,
// starting on the 1st (their first partial month is free).
//
// A second link, /autopay, is for current families who already paid for this
// month another way. It charges nothing today, saves their card, and starts
// $99 a month on the next 1st. It isn't linked on the site. The owner emails it.
//
// It needs one setting in Netlify (Site configuration > Environment variables):
//   STRIPE_SECRET_KEY = a Stripe restricted key with "Checkout Sessions: Write"
//
// No packages or build step. Netlify runs this file as is.

// Wednesdays with no class. Update each school year from the calendar.
const NO_CLASS_DATES = ["2026-12-23", "2026-12-30"];

// Stripe prices (from the Stripe Dashboard product catalog).
const PRICES = {
  monthly: "price_1TP8o0HbwRtHJfxFiqe0u0G4", // Little Roots Monthly Enrollment, $99 a month
  sibling: "price_1UlPTwHbwRtHJfxF0JFotOl5", // Sibling Monthly Tuition, $49 a month. Leave empty to hide the sibling option at checkout.
  restOfMonth: {
    1: "price_1UaJ0PHbwRtHJfxFIM5GA1V5", // $24, one class left
    2: "price_1UhcGkHbwRtHJfxFmxgt2wl5", // $48, two classes left
    3: "price_1UYaDsHbwRtHJfxFdUWLZgjn", // $74, three or more classes left
  },
};
const REST_OF_MONTH_DOLLARS = { 1: 24, 2: 48, 3: 74 };

const TIME_ZONE = "America/Los_Angeles";
const EMAIL = "hello@littleroots.school";

export default async (req) => {
  const url = new URL(req.url);
  const origin = url.origin;
  const isAutopay = url.pathname.replace(/\/+$/, "") === "/autopay";
  const backLink = isAutopay ? `${origin}/` : `${origin}/register.html#enroll`;

  // New families start from the Enroll button (a form). Anything else goes back to the page.
  // The /autopay link is clicked from an email, so it works as a plain link.
  if (!isAutopay && req.method !== "POST") {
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
      body: toFormBody(checkoutSettings(new Date(), origin, isAutopay)),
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

export const config = { path: ["/start-tuition", "/autopay"] };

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

  const classesLeft = isAutopay ? 0 : classesLeftThisMonth(today);
  // Stripe needs at least 48 hours to set a charge today plus billing on the 1st.
  // Within two days of the 1st, nothing is charged today. The only class that can
  // fall in that window is a month's last Wednesday (like March 31, 2027), so a
  // family who signs up the day before gets that one class free.
  const chargeToday = classesLeft > 0 && firstOfNext - nowSeconds > 49 * 3600;
  const tier = Math.min(classesLeft, 3);
  const thisMonth = monthName(today);
  const firstBill = `${monthName(next)} 1`;
  const hasSibling = Boolean(PRICES.sibling);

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
    // The owner asked for this line (December 11, 2026) because Stripe labels the
    // wait until the 1st a "trial", even though the family pays today.
    message += ` If you see the word “trial” on this page, don’t worry. Stripe uses that word for the days before your autopay starts on the 1st.`;
    if (hasSibling) message += ` Adding a sibling? Their $49 a month starts ${firstBill}, so the rest of ${thisMonth} is free for them.`;
  } else {
    message = `Nothing is charged today. Your $99 monthly tuition charges automatically on the 1st, starting ${firstBill}.`;
    if (hasSibling) message += ` Adding a sibling? Their $49 a month starts ${firstBill} too.`;
  }
  message += ` Cancel anytime with two weeks’ notice before the 1st. Questions? Email ${EMAIL}.`;

  const settings = {
    mode: "subscription",
    // Stripe's button wording can't be custom. "subscribe" is the closest to "Enroll"
    // (the default said "Pay and start trial"). Subscription mode only allows pay or subscribe.
    submit_type: "subscribe",
    line_items: [{ price: PRICES.monthly, quantity: 1 }],
    payment_method_collection: "always",
    subscription_data: {
      description: "Little Roots monthly tuition",
      metadata: { source: isAutopay ? "autopay link" : "website" },
    },
    custom_fields: [
      {
        key: "childname",
        label: { type: "custom", custom: "Child’s name (and any siblings)" },
        type: "text",
      },
    ],
    custom_text: { submit: { message } },
    metadata: {
      source: isAutopay ? "autopay link" : "website",
      classes_left_this_month: String(classesLeft),
    },
    // An hour to finish, but always done at least 5 minutes before the 1st.
    expires_at: nowSeconds + Math.min(3600, Math.max(1800, firstOfNext - nowSeconds - 300)),
    success_url: isAutopay ? `${origin}/autopay-done.html` : `${origin}/enrolled.html`,
    cancel_url: isAutopay ? `${origin}/` : `${origin}/register.html#enroll`,
  };

  if (chargeToday) {
    // Charge the rest of this month now. Stripe calls the time until the 1st a
    // "trial", which is just how it waits to start the $99 on the 1st.
    settings.line_items.push({ price: PRICES.restOfMonth[tier], quantity: 1 });
    settings.subscription_data.trial_end = firstOfNext;
    settings.subscription_data.trial_settings = {
      end_behavior: { missing_payment_method: "cancel" },
    };
  } else {
    // Nothing today. Save the card and start billing on the 1st.
    settings.subscription_data.billing_cycle_anchor = firstOfNext;
    settings.subscription_data.proration_behavior = "none";
  }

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
  for (const offsetHours of [8, 7]) {
    const guess = new Date(Date.UTC(year, month - 1, 1, offsetHours));
    const hour = new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE,
      hour: "numeric",
      hourCycle: "h23",
    }).format(guess);
    if (Number(hour) === 0) return Math.floor(guess.getTime() / 1000);
  }
  return Math.floor(Date.UTC(year, month - 1, 1, 8) / 1000);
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
