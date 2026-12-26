{
  // Shown in the footer and used by the "Email this message" button.
  // It appears on adapplianceservice.com and when you open the file on your computer,
  // but not on preview links, so nobody writes to an inbox that isn't ready.
  const onSite = /(^|\.)adapplianceservice\.com$/.test(location.hostname) || location.protocol === 'file:';
  const EMAIL = onSite ? 'info@adapplianceservice.com' : '';
  const PHONE = '+18476377884';
  const SHOWN = '847-637-7884';

  const $ = id => document.getElementById(id);
  const picks = [...document.querySelectorAll('[data-pick]')];
  const zips = [...document.querySelectorAll('#zips li')];
  const help = $('sent').textContent.replace('copy it or call', EMAIL ? 'email it, copy it or call' : 'copy it or call');

  const isZip = z => /^\d{5}$/.test(z);
  const findZip = z => zips.find(li => li.dataset.zip === z);
  const town = li => li.textContent.replace(li.dataset.zip, '').trim();
  const zipAnswer = z => {
    const hit = findZip(z);
    return hit ? `Yes, we cover ${z}, ${town(hit)}` : `${z} isn’t on our list. Call ${SHOWN} to ask about it.`;
  };

  // tell search engines the same ZIPs that the page lists
  const facts = document.querySelector('script[type="application/ld+json"]');
  facts.textContent = JSON.stringify({ ...JSON.parse(facts.textContent), areaServed: zips.map(li => li.dataset.zip), ...(EMAIL && { email: EMAIL }) });

  const buildMessage = () => {
    const article = document.querySelector('article.on');
    if (!article) return '';
    const problems = [...article.querySelectorAll(':checked')].map(i => i.value).join(', ');
    const name = $('name').value.trim();
    const zip = $('zip').value;
    const more = $('more').value.trim();
    let msg = 'Hi AD Appliance Repair' + (name ? `, this is ${name}` : '') + '. ';
    msg += `I need a repair. ${article.dataset.name}: ${problems || 'not working'}.`;
    if (isZip(zip)) msg += ` ZIP ${zip}.`;
    if (more) msg += ` ${more}`;
    return msg;
  };

  const update = () => {
    const msg = buildMessage();
    const body = encodeURIComponent(msg);
    $('message').textContent = msg || 'Choose an appliance and we’ll write it for you';
    // "?&body=" is the form that both iPhone and Android accept
    $('text').href = msg ? `sms:${PHONE}?&body=${body}` : `sms:${PHONE}`;
    if (EMAIL) $('mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Repair request')}&body=${body}`;
    $('zip-note').textContent = isZip($('zip').value) ? zipAnswer($('zip').value) : '';
    $('sent').textContent = help;
  };

  const pick = id => {
    picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === id));
    document.querySelectorAll('article').forEach(a => a.classList.toggle('on', a.id === id));
    $('appliance').value = id;
    $('picked').textContent = id ? `${$(id).dataset.name} selected. Common problems are listed below.` : '';
    update();
  };

  // nothing can be sent until an appliance is chosen
  const ready = e => {
    if (document.querySelector('article.on')) return true;
    e.preventDefault();
    $('sent').textContent = 'Choose an appliance first';
    $('appliance').focus();
    return false;
  };

  picks.forEach(b => b.addEventListener('click', () => {
    pick(b.dataset.pick);
    // bring the questions into view if they are below the screen
    const box = $('request').getBoundingClientRect();
    if (box.top > innerHeight * 0.6) $('request').scrollIntoView();
  }));
  $('appliance').addEventListener('change', e => pick(e.target.value));

  ['zip', 'myzip'].forEach(id => $(id).addEventListener('input', e => {
    const digits = e.target.value.replace(/\D/g, '');
    if (digits !== e.target.value) e.target.value = digits;
  }));
  $('zip').addEventListener('change', e => {
    if (e.target.value && !isZip(e.target.value)) $('zip-note').textContent = 'Enter all 5 digits of the ZIP code';
  });

  $('request').addEventListener('input', e => { if (e.target.id !== 'appliance') update(); });
  $('form').addEventListener('submit', e => e.preventDefault());
  $('text').addEventListener('click', ready);
  $('mail').addEventListener('click', ready);

  $('copy').addEventListener('click', async e => {
    if (!ready(e)) return;
    try {
      await navigator.clipboard.writeText(buildMessage());
      $('sent').textContent = `Copied. Paste it into a text to ${SHOWN}.`;
    } catch {
      getSelection().selectAllChildren($('message'));
      $('sent').textContent = `The message is selected. Copy it, then text it to ${SHOWN}.`;
    }
  });

  $('check').addEventListener('submit', e => {
    e.preventDefault();
    const zip = $('myzip').value;
    zips.forEach(li => li.classList.toggle('hit', li.dataset.zip === zip));
    $('answer').textContent = isZip(zip) ? zipAnswer(zip) : 'Enter a 5-digit ZIP code';
  });

  if (EMAIL) {
    $('mail').hidden = false;
    $('email-line').hidden = false;
    $('email').textContent = EMAIL;
    $('email').href = `mailto:${EMAIL}`;
  }

  // links such as /#dryer open with that appliance chosen (handy for ads)
  const fromHash = () => {
    const id = location.hash.slice(1);
    if (picks.some(b => b.dataset.pick === id)) { pick(id); $('request').scrollIntoView(); return true; }
  };
  addEventListener('hashchange', fromHash);
  if (!fromHash()) pick('');
}
