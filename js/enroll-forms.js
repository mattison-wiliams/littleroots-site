/* Enrollment form (enrolled.html) and waiver form (waiver.html).
   Netlify collects the answers (forms named "enrollment" and "waiver").
   This file only saves families some typing: it remembers the email and child's
   name from the enrollment form and fills them in on the waiver, and it adds the
   date and time to each signed waiver. Both forms still work without it. */
(function () {
  var KEY = 'littleroots-enrollment';

  var enrollment = document.getElementById('enrollment-form');
  if (enrollment) {
    enrollment.addEventListener('submit', function () {
      try {
        sessionStorage.setItem(KEY, JSON.stringify({
          email: enrollment.elements.email.value,
          child: enrollment.elements.child_name.value
        }));
      } catch (e) { /* private browsing can block this, and that's fine */ }
    });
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
