{
  // Cut times in seconds, exactly as the kit reported them.
  const films = [
    { id: 'tape-a', name: 'Ferd’s World, “My Little Sister Hired 100 Hitmen To Kill Me”', cuts: [0.8,1.2,1.7,1.8,1.9,2.3,2.6,6,7.9,10.2,15.1,17.9,19.7,22.7,25.9,28.9,32.1,35.1,37.2,39.3,42.1,45.9,49.3,51.6,52.5,54.8,59.3] },
    { id: 'tape-b', name: 'Our own film, “Hotel Forever”', cuts: [4,5.7,7.4,8.8,11.8,15.1,18.8,22.9,26.2,28.8,32.3,35.6,38.2,40.7,45.6,49.8,55.5,57] },
  ];
  for (const f of films) {
    const box = document.getElementById(f.id), p = document.createElement('p'), bar = document.createElement('div');
    p.className = 'in'; bar.className = 'shots';
    for (const t of [f.name, `${f.cuts.length} cuts in 60 seconds`]) p.append(Object.assign(document.createElement('span'), { textContent: t }));
    [0, ...f.cuts].forEach((s, i, all) => {
      const shot = document.createElement('i');
      shot.style.flex = `${(all[i + 1] ?? 60) - s} 0 0`;
      bar.append(shot);
    });
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `${f.cuts.length} cuts in the first 60 seconds`);
    if (f.id === 'tape-b') box.classList.add('b');
    box.append(p, bar);
  }

  const copy = document.getElementById('copy');
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(document.getElementById('cmd').textContent); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Select and copy'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2000);
  };

  // The sign-up block stays hidden until the database is configured.
  const cfg = window.MV_CONFIG || {}, form = document.getElementById('form'), msg = document.getElementById('msg');
  if (cfg.url && cfg.key) document.getElementById('updates').hidden = false;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = form.email.value.trim().toLowerCase(), send = document.getElementById('send');
    if (!form.email.checkValidity() || !email) { msg.textContent = 'Enter an address like name@example.com.'; form.email.focus(); return; }
    const done = () => { form.reset(); msg.textContent = 'You’re on the list.'; };
    if (form.website.value) return done(); // filled only by bots
    send.disabled = true; msg.textContent = 'Saving…';
    try {
      const r = await fetch(`${cfg.url}/rest/v1/signups`, {
        method: 'POST',
        headers: { apikey: cfg.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ email }),
      });
      if (r.ok || r.status === 409) done(); // 409: already signed up
      else msg.textContent = 'That didn’t save. Check the address and try again.';
    } catch { msg.textContent = 'No connection. Try again in a moment.'; }
    send.disabled = false;
  };
}
