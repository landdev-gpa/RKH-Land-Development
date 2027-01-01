/* Pilihan bahasa halaman Masuk Aman. Hanya teks tetap di halaman; pesan dari server tetap berbahasa Indonesia. */
(() => {
  const EN = {
    '#login h1': 'Welcome Back', '#login .sub': 'Sign in to continue to Land Development portal',
    'label[for=employee]': 'Email address / Employee ID', '#employee@placeholder': 'Enter your email or ID', '.ingat span': 'Remember me', '#lupa': 'Forgot password?', '#ajakT': 'Don\'t have an account?', '#ajakB': 'Sign Up', '.brand p': 'Land Development', 'label[for=password]': 'Password', '#password@placeholder': 'Enter your password',
    '#bio strong': 'Biometric Verification', '#bioDesc': 'Face ID or fingerprint', '#digits legend': 'Verification Code',
    '#signin span': 'Log In', '#device': 'Verify Device', '#again': 'Start over', '#bantu': 'Support / Help',
    '#register h1': 'Create Account', '#register .sub': 'Employee and field personnel registration',
    'label[for=name]': 'Full Name', '#name@placeholder': 'As in employee records', 'label[for=staffId]': 'Employee ID', '#staffId@placeholder': 'Enter employee ID',
    'label[for=contact]': 'Work Email', '#contact@placeholder': 'Registered work email', 'label[for=newPass]': 'Password', '#newPass@placeholder': 'At least 12 characters',
    'label[for=confirm]': 'Confirm Password', '#confirm@placeholder': 'Repeat password', 'label[for=terms]': 'I agree to the ',
    '#pilihModul': 'Choose a module', '#logout': 'Sign out of secure session', '#close': 'Got it',
    'nav [data-tab=register]': 'Sign Up', 'nav [data-tab=login]': 'Sign In'
  };
  const asal = new Map, pilih = document.getElementById('lang');
  const ambil = () => { try { return localStorage.getItem('gpa-bahasa') } catch { return null } };
  function terap(b) {
    document.documentElement.lang = b;
    for (const [kunci, teks] of Object.entries(EN)) {
      const [sel, attr] = kunci.split('@');
      for (const e of document.querySelectorAll(sel)) {
        const k = e, lama = asal.get(k) ?? asal.set(k, attr ? e.getAttribute(attr) : e.innerHTML).get(k);
        if (attr) e.setAttribute(attr, b === 'en' ? teks : lama); else if (b === 'en') e.textContent = teks; else e.innerHTML = lama;
      }
    }
    for (const a of document.querySelectorAll('.modul a')) a.querySelector('span').textContent = a.dataset[b] || a.dataset.id;
  }
  /* Ingat saya: hanya email atau ID yang diingat di HP ini. Kata sandi tidak pernah disimpan. */
  const id = document.getElementById('employee'), ingat = document.getElementById('ingat');
  try { const v = localStorage.getItem('gpa-ingat'); if (v) { id.value = v; ingat.checked = true } } catch {}
  document.getElementById('login').addEventListener('submit', () => { try { ingat.checked ? localStorage.setItem('gpa-ingat', id.value.trim()) : localStorage.removeItem('gpa-ingat') } catch {} });
  pilih.value = ambil() === 'en' ? 'en' : 'id';
  pilih.onchange = () => { try { localStorage.setItem('gpa-bahasa', pilih.value) } catch {} terap(pilih.value) };
  if (pilih.value === 'en') terap('en');
})();
