const validateConfirmPassword = (() => {
  const handlePasswordValidation = (event) => {
    const passwordField        = document.getElementById('password');
    const confirmPasswordField = document.getElementById('confirmPassword');
    const password             = passwordField?.value;
    const confirmPassword      = confirmPasswordField?.value;

    if (password !== confirmPassword) event.preventDefault();
  }

  const form = document.querySelector('.form.sign-up');
  if (!form) return;

  form.addEventListener('submit', handlePasswordValidation);
})();
