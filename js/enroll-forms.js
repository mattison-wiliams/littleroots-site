/* Enrollment form (enrolled.html), trial form (trial-booked.html), and waiver form (waiver.html).
   Netlify collects the answers (forms named "enrollment", "trial", and "waiver").
   This file only saves families some typing: it remembers the email and child's
   name from the enrollment or trial form and fills them in on the waiver, shows the
   Wednesday a trial family picked when they paid, shows an enrolling family's first
   class on the welcome page, and adds the date and time to each signed waiver.
   All three forms still work without it. */
(function () {
  var KEY = 'littleroots-enrollment';

  // Remember the email and child's name for the waiver page.
  ['enrollment-form', 'trial-form'].forEach(function (id) {
    var form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', function () {
      try {
        sessionStorage.setItem(KEY, JSON.stringify({
          email: form.elements.email.value,
          child: form.elements.child_name.value
        }));
      } catch (e) { /* private browsing can block this, and that's fine */ }
    });
  });

  // Enrollment form: the "where did you hear about us?" box shows up when they pick
  // "Somewhere else" and must be filled in then. Without this file it's always shown.
  var heard = document.getElementById('heard-about');
  var heardOther = document.getElementById('heard-other');
  if (heard && heardOther) {
    var otherField = document.getElementById('heard-other-field');
    var update = function () {
      var isOther = heard.value === 'Somewhere else';
      otherField.hidden = !isOther;
      heardOther.required = isOther;
      if (!isOther) heardOther.value = '';
    };
    heard.addEventListener('change', update);
    update();
  }

  // Trial page: show the Wednesday they picked at checkout, and send it with the form.
  var trialDate = document.getElementById('trial-date');
  if (trialDate) {
    var match = /[?&]date=(\d{4})-(\d{2})-(\d{2})(?:&|$)/.exec(window.location.search);
    if (match) {
      var day = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
      var label = day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
      trialDate.value = label;
      document.getElementById('trial-date-text').textContent = label;
      document.getElementById('trial-date-line').hidden = false;
    }
  }

  // Welcome page after paying: show the family's first class, which the Enroll now
  // checkout passes along as ?first=YYYY-MM-DD. Without it, the line stays hidden.
  var firstLine = document.getElementById('first-class-line');
  if (firstLine) {
    var first = /[?&]first=(\d{4})-(\d{2})-(\d{2})(?:&|$)/.exec(window.location.search);
    if (first) {
      var firstDay = new Date(Date.UTC(+first[1], +first[2] - 1, +first[3]));
      document.getElementById('first-class-text').textContent = firstDay.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
      firstLine.hidden = false;
    }
  }

  var waiver = document.getElementById('waiver-form');
  if (waiver) {
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { saved = null; }
    if (saved) {
      if (!waiver.elements.children.value) waiver.elements.children.value = saved.child || '';
      if (!waiver.elements.email.value) waiver.elements.email.value = saved.email || '';
    }

    waiver.addEventListener('submit', function () {
      waiver.elements.signed_on.value = new Date().toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles',
        dateStyle: 'long',
        timeStyle: 'short'
      }) + ' Pacific';
    });
  }
})();
