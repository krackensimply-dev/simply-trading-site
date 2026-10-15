(() => {
  const allowed = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','a'];
  const params = new URLSearchParams(location.search);
  const campaign = new URLSearchParams();
  for (const key of allowed) {
    const value = params.get(key);
    if (value && value.length <= 200) campaign.set(key, value);
  }
  campaign.set('utm_source', campaign.get('utm_source') || document.body.dataset.source || 'website');
  campaign.set('utm_medium', campaign.get('utm_medium') || 'landing_page');
  campaign.set('utm_campaign', campaign.get('utm_campaign') || (document.body.dataset.source === 'bootcamp' ? 'bootcamp_interest' : 'options_course_trial'));
  // Event preparation only: no collector or third-party analytics is installed.
  const track = (event, details = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event, funnel:document.body.dataset.source, page_path:location.pathname,
      campaign_source:campaign.get('utm_source'), campaign_medium:campaign.get('utm_medium'),
      campaign_name:campaign.get('utm_campaign'), ...details});
  };
  track('funnel_view');
  document.querySelectorAll('[data-track]').forEach(element => element.addEventListener('click', () => {
    track(element.dataset.track, {plan:element.dataset.plan || 'none'});
  }));
  if ('IntersectionObserver' in window) {
    const offerObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { track('membership_view', {section:entry.target.id}); offerObserver.unobserve(entry.target); }
    }), {threshold:0.15});
    document.querySelectorAll('#plans,#membership').forEach(element => offerObserver.observe(element));
  }
  document.querySelectorAll('a.checkout').forEach(link => {
    const url = new URL(link.href);
    for (const [key,value] of campaign) url.searchParams.set(key,value);
    link.href = url.href;
    link.addEventListener('click', () => {
      track('members_checkout_click', {plan:link.dataset.plan || 'unspecified'});
    });
  });
  // Preserve campaign labels for free entry without calling a free click a sale.
  document.querySelectorAll('a.free-course-link').forEach(link => {
    const url = new URL(link.href);
    for (const [key,value] of campaign) url.searchParams.set(key,value);
    link.href = url.href;
  });
  document.querySelectorAll('a[href^="/"]').forEach(link => {
    const url = new URL(link.href);
    if (url.pathname === '/privacy/') return;
    for (const [key,value] of campaign) url.searchParams.set(key,value);
    link.href = url.pathname + url.search + url.hash;
  });
  let toastTimer;
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const toast = document.querySelector('.toast');
    try { await navigator.clipboard.writeText('20OFF'); toast.textContent = 'Copied: 20OFF'; track('coupon_copy', {coupon:'20OFF'}); }
    catch { toast.textContent = 'Use code 20OFF at checkout.'; }
    toast.classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 3500);
  }));
})();

(() => {
  document.querySelectorAll('.academy-browser').forEach(browser => {
    const tabs = [...browser.querySelectorAll('[role="tab"]')];
    function activate(tab) {
      tabs.forEach(item => { const selected = item === tab; item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1; });
      browser.querySelectorAll('[role="tabpanel"]').forEach(panel => { panel.hidden = panel.id !== tab.getAttribute('aria-controls'); });
    }
    tabs.forEach((tab,index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        let next;
        if (['ArrowDown','ArrowRight'].includes(event.key)) next = (index + 1) % tabs.length;
        if (['ArrowUp','ArrowLeft'].includes(event.key)) next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next !== undefined) { event.preventDefault(); activate(tabs[next]); tabs[next].focus(); }
      });
    });
    const orientation = matchMedia('(max-width:600px)');
    const updateOrientation = () => browser.querySelector('[role="tablist"]').setAttribute('aria-orientation', orientation.matches ? 'horizontal' : 'vertical');
    updateOrientation(); orientation.addEventListener('change', updateOrientation);
  });
  const sessions = {
    prepare: ['Start with the pre-market outlook.', 'Review the levels, scenarios and names the team is watching.'],
    execute: ['Follow the setup as it develops.', 'Hear the reasoning behind entries, exits and risk as the market moves.'],
    review: ['Review the trading day.', 'Revisit the trades, the decisions and the lessons in the daily recap.']
  };
  document.querySelectorAll('[data-session]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-session]').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
    const [title,copy] = sessions[button.dataset.session];
    document.getElementById('session-title').textContent = title;
    document.getElementById('session-copy').textContent = copy;
  }));
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), {threshold:0.06});
    document.body.classList.add('motion-ready');
    document.querySelectorAll('.section-heading,.features article,.academy-browser,.plan-card,.steps article,.offer>div').forEach(element => { element.classList.add('reveal'); observer.observe(element); });
  }
  const progress = document.querySelector('.reading-progress');
  const updateProgress = () => { const height = document.documentElement.scrollHeight - innerHeight; progress.style.transform = `scaleX(${height > 0 ? Math.min(1, Math.max(0, scrollY / height)) : 0})`; };
  addEventListener('scroll',updateProgress,{passive:true}); addEventListener('resize',updateProgress); updateProgress();
})();

(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-nav');
  if (menuButton && menu) {
    function closeMenu() { menu.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); }
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menu.hidden = !open;
      menuButton.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) { closeMenu(); menuButton.focus(); }
    });
    matchMedia('(min-width:851px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
  }
  const examples = {
    hold: {
      path: 'M310 132 L337 144 L365 116 L392 123 L422 85 L452 97 L483 58 L527 42',
      color: '#9de0a1',
      title: 'Watch the hold. Then the follow-through.',
      copy: 'A move beyond a level starts the question. Holding above it and following through adds context; it does not guarantee the next move.'
    },
    fail: {
      path: 'M310 132 L337 163 L365 174 L392 153 L422 191 L452 182 L483 219 L527 234',
      color: '#d8bb7d',
      title: 'When the reaction changes, revisit the idea.',
      copy: 'Falling back below the level weakens the breakout idea. Reassess the setup against your pre-defined invalidation instead of forcing the original prediction.'
    }
  };
  document.querySelectorAll('.market-board').forEach(board => {
    board.querySelectorAll('[data-scenario]').forEach(button => button.addEventListener('click', () => {
      const example = examples[button.dataset.scenario];
      if (!example) return;
      board.querySelectorAll('[data-scenario]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      board.querySelector('[data-scenario-line]').setAttribute('d', example.path);
      board.querySelector('[data-scenario-line]').setAttribute('stroke', example.color);
      board.querySelector('[data-scenario-title]').textContent = example.title;
      board.querySelector('[data-scenario-copy]').textContent = example.copy;
    }));
  });
})();

// Bootcamp inquiries are explicitly email drafts, never claimed as submitted leads.
(() => {
  const form = document.getElementById('bootcamp-inquiry');
  if (!form) return;
  form.hidden = false;
  const preview = document.getElementById('inquiry-preview');
  const message = document.getElementById('inquiry-message');
  const send = document.getElementById('inquiry-send');
  const status = document.getElementById('inquiry-status');
  form.addEventListener('input', () => {
    preview.hidden = true;
    message.value = '';
    send.href = 'mailto:bentelle.st@gmail.com';
    status.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = form.elements.name.value.trim();
    const experience = form.elements.experience.value;
    const goal = form.elements.goal.value.trim();
    if (!name || !goal) { status.textContent = 'Please enter your name and what you would like to learn.'; return; }
    const body = `Hello Simply Trading team,\n\nI’m interested in the planned Bootcamp.\n\nName: ${name}\nExperience: ${experience}\nWhat I would like to learn: ${goal}\n\nPlease share the program details when available. I understand enrollment is not yet open and this inquiry does not reserve a seat.\n\nThank you,\n${name}`;
    message.value = body;
    send.href = `mailto:bentelle.st@gmail.com?subject=${encodeURIComponent('Simply Trading Bootcamp inquiry')}&body=${encodeURIComponent(body)}`;
    preview.hidden = false;
    status.textContent = 'Draft prepared. Nothing has been sent—open your email app or copy the message, then send it yourself.';
    message.focus();
  });
  document.getElementById('inquiry-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(message.value); status.textContent = 'Message copied. Paste it into an email to bentelle.st@gmail.com and send it.'; }
    catch { message.focus(); message.select(); status.textContent = 'Select and copy the message above, then email bentelle.st@gmail.com.'; }
  });
})();
