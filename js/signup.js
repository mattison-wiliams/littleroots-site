/* Email list sign-up in the footer.
   Netlify collects the answers (the form is named "email-list").
   This file just sends the form without leaving the page and shows a thank-you message. */
(function () {
  var form = document.querySelector('.signup-form');
  if (!form) return;

  var status = document.querySelector('.signup-status');
  var button = form.querySelector('button[type="submit"]');
  var buttonText = button.textContent;

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    button.disabled = true;
    button.textContent = 'Sending...';
    status.className = 'signup-status';
    status.textContent = '';

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    })
      .then(function (response) {
        if (!response.ok) throw new Error('Sign-up was not saved');
        form.hidden = true;
        document.getElementById('signup-heading').hidden = true;
        status.className = 'signup-status is-success';
        status.textContent = 'Thank you, you’re on the list! We’ll email you about openings and new classes.';
      })
      .catch(function () {
        button.disabled = false;
        button.textContent = buttonText;
        status.className = 'signup-status is-error';
        status.innerHTML = 'Something went wrong and we couldn’t save your sign-up. Please try again, or email <a href="mailto:hello@littleroots.school">hello@littleroots.school</a> and we’ll add you.';
      });
  });
})();
