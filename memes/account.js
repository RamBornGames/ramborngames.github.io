import { templates } from './catalog.js';
import { apiFetch, isPages, studioOrigin } from './transport.js';

const base = '/memes/api/profile';
const sections = {
  profile: 'Player profile',
  gift: 'Daily gift',
  shop: 'Badge shop',
  faq: 'How to play',
  news: 'News',
  terms: 'Terms of play',
  privacy: 'Privacy',
  credits: 'Credits',
  remove: 'Delete profile',
  rotate: 'Replace recovery key',
};

function el(tag, value, className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function button(text, action, secondary = false) {
  const control = el('button', text, secondary ? 'acct-button acct-secondary' : 'acct-button');
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function field(label, input) {
  const row = el('label', label, 'acct-field');
  row.append(input);
  return row;
}

function link(text, href) {
  const a = el('a', text);
  a.href = href;
  return a;
}

const notes = {
  faq: [
    [
      'How do I start?',
      'Enter a nickname, then choose quick play or create a private room. Your friends can join with its invite link or room code. You need two people to start.',
    ],
    [
      'What happens in a round?',
      'Write a top caption, bottom caption, or both before the timer expires. Everyone rates the anonymous entries. Choose one Buddy during voting to share in that entry’s success or loss.',
    ],
    [
      'How do points work?',
      'Upvotes add points, downvotes take points away, and a neutral vote adds zero. Each Buddy gives the entry’s creator another 10 points. You earn half of your chosen entry’s resulting score. Relaxed mode skips the scoring.',
    ],
    [
      'What are profiles for?',
      'You can play as a guest. Sign in before joining a room to keep your coins, wins, and badges across devices. Save your recovery key in a password manager to sign back in. On GitHub Pages the session belongs to this browser tab. Partner sign-in, when available, continues on the game server.',
    ],
    [
      'When does my gift reset?',
      'You can collect 50 coins once per UTC calendar day. Finishing a signed-in game earns another 10 coins. Spend coins on permanent profile badges in the shop.',
    ],
  ],
  privacy: [
    [
      'In a room',
      'The game server receives your nickname, avatar, captions, votes and game actions. Other players see your nickname, published captions and results. People who receive a private invitation can share it. Downloaded memes can outlive the room.',
    ],
    [
      'On your device',
      'Your browser stores game preferences and rejoin information. Signing in on GitHub Pages stores a session key in this tab and sends it directly to the game API. On the game server’s own site, an HTTP-only cookie keeps you signed in. Sessions expire after 30 days. Keep your recovery key to sign in again.',
    ],
    [
      'With a player profile',
      'The server stores your chosen name, coin balance, badges, claim date, completed game records and win count. It stores digests of sign-in keys. Keep your recovery key private. Anyone who has it can use the profile.',
    ],
    [
      'Optional partner sign-in',
      'When a listed provider is used, the game derives a profile identifier from its user ID, then discards the access token. We do not request an email address. A temporary sign-in cookie expires after ten minutes.',
    ],
    [
      'Hosting and deletion',
      'GitHub Pages serves the game interface. Cloudflare hosts the game API and the server-hosted version of the interface. These services receive connection data, including IP addresses, when you visit. You can remove your active profile and its game records under Player profile. Players’ saved copies of memes and existing room results are separate.',
    ],
  ],
  terms: [
    [
      'Playing together',
      'Use a nickname and captions you are comfortable sharing with your room. Treat other players respectfully. Keep private information, targeted harassment and unlawful content out of nicknames and captions.',
    ],
    [
      'What you create',
      'Use material you have the right to share. By submitting a caption, you allow the game to display it to the room and players to save the resulting meme. Your creative work remains yours.',
    ],
    [
      'Coins and badges',
      'Coins are free game rewards used for cosmetic badges. They have no cash value. A badge is a one-time unlock for a profile. There is no recurring charge, payment checkout or payout.',
    ],
    [
      'Your account',
      'Guard your recovery key, and sign out on shared devices. Deleting your profile removes the active profile and its balance from the game.',
    ],
  ],
  news: [
    [
      'Meme Social opens its doors',
      'Create a room, deal a photo to everyone, and vote on the captions. Four modes let your group play for points, share a single photo, riff on a topic, or keep it relaxed.',
    ],
    [
      'The first badge collection',
      'Daily gifts and completed games earn coins. Visit the shop to unlock Plus, Premium, and Elite profile badges.',
    ],
  ],
};

export function setupAccount({ dialog, notify = () => {}, onChange = () => {} }) {
  let profile = null,
    providers = [],
    catalog = [],
    gift = 50;
  let current = '',
    recovery = '',
    busy = false,
    loaded = false,
    error = '';
  let trail = [];
  let opener,
    body,
    title,
    version = 0,
    loading;
  const initialLabel = dialog.getAttribute('aria-labelledby');
  const change = (data) => {
    profile = data.profile;
    onChange(profile);
  };

  async function api(path, payload) {
    const response = await apiFetch(
      base + path,
      payload === undefined
        ? { cache: 'no-store' }
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            cache: 'no-store',
          },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !('profile' in data))
      throw new Error(data.error || 'Profiles are temporarily unavailable. Try again shortly.');
    return data;
  }

  async function refresh() {
    if (loading) return loading;
    const rev = version;
    loading = (async () => {
      const data = await api('');
      if (version === rev) {
        providers = data.providers;
        catalog = data.catalog;
        gift = data.gift;
        loaded = true;
        change(data);
      }
    })();
    try {
      await loading;
    } finally {
      loading = undefined;
    }
  }

  function draw() {
    if (!current || !dialog.open) return;
    title.textContent = sections[current];
    const previous = dialog.contains(document.activeElement) ? document.activeElement : null;
    body.replaceChildren();
    if (current in notes) {
      notes[current].forEach(([heading, copy]) => {
        if (current === 'faq') {
          const group = el('details');
          group.append(el('summary', heading), el('p', copy));
          body.append(group);
        } else body.append(el('h3', heading), el('p', copy));
      });
      if (current === 'privacy') {
        body.append(
          link(
            'GitHub privacy statement',
            'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
          ),
          link('Cloudflare privacy policy', 'https://www.cloudflare.com/privacypolicy/'),
        );
      }
      if (current === 'privacy' || current === 'terms')
        body.append(link('Contact Ramsey Fireborn Games', 'mailto:hello@ramseyfireborngames.com'));
    } else if (current === 'credits') {
      body.append(
        el(
          'p',
          'Meme Social is an independent Ramsey Fireborn Games party game inspired by Make it Meme.',
        ),
        link('Ramsey Fireborn Games', 'https://ramseyfireborngames.com/'),
        el('h3', 'Template photography'),
      );
      const list = el('ul', undefined, 'acct-credits');
      for (const photo of templates) {
        const row = el('li');
        row.append(link(photo.title + ' — ' + photo.author, photo.source));
        list.append(row);
      }
      body.append(list, link('Pexels photo license', 'https://www.pexels.com/license/'));
    } else if (!loaded) {
      if (!error) body.append(el('p', 'Loading your profile…'));
    } else if (current === 'shop') {
      body.append(
        el(
          'p',
          profile ? profile.coins + ' coins available' : 'Earn free coins to unlock a profile badge.',
          'acct-balance',
        ),
      );
      const items = el('div', undefined, 'acct-items');
      for (const item of catalog) {
        const row = el('div', undefined, 'acct-item');
        const glyph = el('span', item.glyph, 'acct-mark ' + item.id);
        glyph.setAttribute('aria-hidden', 'true');
        const copy = el('div');
        copy.append(
          el('strong', item.name),
          el('small', item.cost === 0 ? 'Starter badge' : item.cost + ' coins'),
        );
        const has = profile?.owned.includes(item.id);
        const active = profile?.cosmetic === item.id;
        const canBuy = profile && (has || profile.coins >= item.cost);
        const control = button(
          active ? 'Equipped' : has ? 'Equip' : !profile ? 'Sign in' : 'Unlock',
          () => {
            if (!profile) return show('profile');
            mutate('/equip', { item: item.id }, () => notify(item.name + ' badge equipped.'));
          },
          true,
        );
        control.setAttribute('aria-label', control.textContent + ' ' + item.name + ' badge');
        control.disabled = !!profile && (active || !canBuy);
        row.append(glyph, copy, control);
        items.append(row);
      }
      body.append(
        items,
        el('p', 'Badges stay in your collection. All coins are earned in game.', 'acct-small'),
        button('Open daily gift', () => show('gift'), true),
      );
    } else if (current === 'gift') {
      body.append(
        el('div', '✦', 'acct-gift-icon'),
        el('h3', gift + ' coins'),
        el('p', 'A fresh gift arrives each day at midnight UTC.'),
      );
      const claim = button(
        !profile ? 'Sign in to claim' : profile.giftReady ? 'Claim gift' : 'Claimed today',
        () => {
          if (!profile) return show('profile');
          mutate('/gift', {}, () => notify('Daily gift collected!'));
        },
      );
      claim.disabled = profile && !profile.giftReady;
      body.append(
        claim,
        button('Browse badges', () => show('shop'), true),
      );
    } else if (current === 'remove' || current === 'rotate') {
      const removing = current === 'remove';
      body.append(
        el(
          'p',
          removing
            ? 'Permanently remove your profile, coins, badges, and game statistics? All devices will be signed out.'
            : 'This replaces your old recovery key and signs out other devices. Save the new key before leaving.',
        ),
        button(removing ? 'Delete my profile' : 'Replace key', () =>
          mutate(removing ? '/delete' : '/key', {}, () => {
            current = 'profile';
            notify(removing ? 'Profile deleted.' : 'Recovery key replaced.');
          }),
        ),
        button('Keep current profile', () => show('profile'), true),
      );
    } else if (profile) {
      if (recovery) {
        const key = el('input');
        key.value = recovery;
        key.readOnly = true;
        key.autocomplete = 'off';
        body.append(
          el('h3', 'Save your recovery key'),
          el(
            'p',
            'Store this key in your password manager. You can use it to sign in on another device.',
          ),
          field('Private recovery key', key),
          button('Copy key', async () => {
            try {
              await navigator.clipboard.writeText(recovery);
              notify('Recovery key copied.');
            } catch {
              key.focus();
              key.select();
              notify('Select and copy your key.');
            }
          }),
          button(
            'I saved my key',
            () => {
              recovery = '';
              draw();
            },
            true,
          ),
        );
      } else {
        body.append(
          el('h3', profile.badge + ' ' + profile.name),
          el('p', profile.tier + ' badge collection'),
          el(
            'p',
            profile.coins + ' coins · ' + profile.games + ' games · ' + profile.wins + ' wins',
            'acct-balance',
          ),
          button('Open shop', () => show('shop')),
          button('Daily gift', () => show('gift'), true),
        );
        const rename = el('details');
        const form = el('form', undefined, 'acct-form');
        const name = el('input');
        name.required = true;
        name.maxLength = 24;
        name.value = profile.name;
        name.autocomplete = 'nickname';
        const save = el('button', 'Save name', 'acct-button');
        save.type = 'submit';
        form.append(field('Display name for new rooms', name), save);
        form.onsubmit = (event) => {
          event.preventDefault();
          mutate('/rename', { name: name.value.trim() }, () => notify('Display name updated.'));
        };
        rename.append(el('summary', 'Change display name'), form);
        body.append(rename);
        if (!profile.provider) body.append(button('Replace recovery key', () => show('rotate'), true));
        body.append(
          button('Sign out', () => mutate('/logout', {}, () => notify('Signed out.')), true),
          button('Delete profile', () => show('remove'), true),
        );
      }
    } else {
      body.append(
        el('p', 'Save your badges, coins, and game record. You can join any game as a guest.'),
      );
      const name = el('input');
      name.required = true;
      name.maxLength = 24;
      name.placeholder = 'Your nickname';
      name.autocomplete = 'nickname';
      const create = el('form', undefined, 'acct-form');
      const submit = el('button', 'Create free profile', 'acct-button');
      submit.type = 'submit';
      create.append(field('Display name', name), submit);
      create.onsubmit = (event) => {
        event.preventDefault();
        mutate('/create', { name: name.value.trim() }, () => notify('Profile created.'));
      };
      const recover = el('details');
      const form = el('form', undefined, 'acct-form');
      const key = el('input');
      key.type = 'password';
      key.autocomplete = 'off';
      key.spellcheck = false;
      key.required = true;
      key.maxLength = 81;
      const restore = el('button', 'Sign in with key', 'acct-button');
      restore.type = 'submit';
      form.append(field('Recovery key', key), restore);
      form.onsubmit = (event) => {
        event.preventDefault();
        mutate('/restore', { key: key.value.trim() }, () => notify('Profile restored.'));
      };
      recover.append(el('summary', 'Already have a recovery key?'), form);
      body.append(create, recover);
      if (providers.length && isPages) {
        body.append(
          el(
            'p',
            'Partner sign-in opens the game server. Your signed-in game stays there. Use a recovery key to keep playing on GitHub Pages.',
            'acct-small',
          ),
        );
      }
      for (const provider of providers)
        body.append(
          link(
            'Continue with ' + provider,
            new URL(base + '/oauth/' + provider + '/start', isPages ? studioOrigin : location.origin)
              .href,
          ),
        );
      const legal = el('p', undefined, 'acct-small');
      legal.append(
        'Creating a profile means you agree to the ',
        button('Terms of play', () => show('terms'), true),
        '. Read our ',
        button('Privacy notice', () => show('privacy'), true),
        '.',
      );
      body.append(legal);
    }
    if (error) {
      const message = el('p', error, 'acct-error');
      message.setAttribute('role', 'alert');
      body.append(message);
      if (!loaded) body.append(button('Try again', () => open(current), true));
    }
    if (previous && !previous.isConnected) title.focus();
  }

  async function mutate(path, payload, done) {
    if (busy) return;
    busy = true;
    version++;
    error = '';
    body.querySelectorAll('button,input').forEach((control) => {
      control.disabled = true;
    });
    try {
      const data = await api(path, payload);
      recovery = data.recoveryKey || '';
      change(data);
      done();
    } catch (ex) {
      error = ex.message || 'Connection lost. Please try again.';
    } finally {
      busy = false;
      draw();
    }
  }

  function show(section, nested = true) {
    if (nested && current && current !== section) trail.push(current);
    current = section;
    error = '';
    dialog.setAttribute('aria-labelledby', 'acct-title');
    dialog.classList.add('acct-dialog');
    const head = el('div', undefined, 'acct-head');
    title = el('h2', sections[section]);
    title.id = 'acct-title';
    title.tabIndex = -1;
    const close = button('×', () => dialog.close(), true);
    close.className = 'acct-close';
    close.setAttribute('aria-label', 'Close dialog');
    if (trail.length) {
      const back = button('‹', () => show(trail.pop(), false), true);
      back.className = 'acct-close';
      back.setAttribute('aria-label', 'Go back');
      head.append(back);
    }
    head.append(title, close);
    body = el('div', undefined, 'acct-body');
    dialog.replaceChildren(head, body);
    if (!dialog.open) {
      opener = document.activeElement;
      dialog.showModal();
    }
    draw();
    title.focus();
  }
  async function open(section = 'profile') {
    if (!Object.hasOwn(sections, section)) return;
    trail = [];
    show(section, false);
    if (!['profile', 'shop', 'gift'].includes(section)) return;
    const before = loaded ? JSON.stringify(profile) : null;
    try {
      await refresh();
    } catch (e) {
      error = e.message || 'Connection lost. Please try again.';
    }
    if (current === section && (error || before !== JSON.stringify(profile))) draw();
  }
  dialog.addEventListener('close', () => {
    if (!dialog.classList.contains('acct-dialog') || dialog.open) return;
    dialog.classList.remove('acct-dialog');
    current = '';
    trail = [];
    if (initialLabel) dialog.setAttribute('aria-labelledby', initialLabel);
    else dialog.removeAttribute('aria-labelledby');
    if (opener?.isConnected) opener.focus();
  });
  refresh().catch(() => {});
  const url = new URL(location.href);
  if (url.searchParams.has('signin')) {
    notify(
      url.searchParams.get('signin') === 'ok'
        ? 'Signed in successfully.'
        : 'Partner sign-in did not finish. Please try again.',
    );
    url.searchParams.delete('signin');
    history.replaceState(null, '', url);
  }
  const info = url.searchParams.get('info');
  if (['privacy', 'terms', 'faq', 'credits', 'news'].includes(info)) open(info);
  return {
    open,
    refresh,
    get current() {
      return profile;
    },
  };
}
