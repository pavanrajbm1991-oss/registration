// Vanilla JS: validate, send JSON via fetch, present preview
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('application');
  const preview = document.getElementById('preview');
  const previewBody = document.getElementById('previewBody');
  const closePreview = document.getElementById('closePreview');
  const editBtn = document.getElementById('editBtn');
  const confirmBtn = document.getElementById('confirmBtn');
  const resetBtn = document.getElementById('resetBtn');

  function collectForm() {
    return {
      fullname: form.fullname.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      dob: form.dob.value,
      gender: form.gender.value,
      address: form.address.value.trim()
    };
  }

  function validate(data) {
    if (!data.fullname) return 'Please enter your name.';
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return 'Please enter a valid email.';
    if (!data.phone || data.phone.length < 7) return 'Please enter a valid phone number.';
    if (!data.dob) return 'Please choose your date of birth.';
    if (!data.gender) return 'Please select your gender.';
    if (!data.address) return 'Please enter your address.';
    return null;
  }

  function showPreviewFromServer(obj) {
    // Build preview HTML differently from original project
    previewBody.innerHTML = `
      <div class="preview-body-grid">
        <div class="field">
          <h4>Full name</h4>
          <p>${obj.fullname}</p>
        </div>
        <div class="field">
          <h4>Email</h4>
          <p>${obj.email}</p>
        </div>
        <div class="field">
          <h4>Phone</h4>
          <p>${obj.phone}</p>
        </div>
        <div class="field">
          <h4>Birthday</h4>
          <p>${obj.dob}</p>
        </div>
        <div class="field" style="grid-column:1/-1">
          <h4>Address</h4>
          <p>${obj.address}</p>
        </div>
      </div>
    `;
    preview.classList.remove('hidden');
    preview.setAttribute('aria-hidden', 'false');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = collectForm();
    const err = validate(data);
    if (err) {
      alert(err);
      return;
    }

    // send to server as JSON
    try {
      const res = await fetch('process.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      if (json && json.success) {
        // server returns sanitized payload
        showPreviewFromServer(json.data);
      } else {
        alert('Server error: ' + (json.message || 'Unknown'));
      }
    } catch (err) {
      console.error(err);
      alert('Unable to submit — check console for details.');
    }
  });

  closePreview.addEventListener('click', () => {
    preview.classList.add('hidden');
    preview.setAttribute('aria-hidden', 'true');
  });

  editBtn.addEventListener('click', () => {
    // just close preview and allow editing
    preview.classList.add('hidden');
  });

  confirmBtn.addEventListener('click', () => {
    // show a simple confirmation and close; real app could persist confirmation
    alert('Thank you — your registration has been confirmed!');
    preview.classList.add('hidden');
    form.reset();
  });

  resetBtn.addEventListener('click', () => form.reset());
});
