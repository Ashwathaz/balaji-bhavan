// The same two scroll ranges drive the enhanced and offline versions.
// Neither pins the page or changes the space occupied by a photo.
function photoTracks() {
  const hero = document.querySelector('.hero-visual');
  const story = document.querySelector('.story-image');
  const position = element => element.getBoundingClientRect().top + window.scrollY;

  return [
    {
      element: hero,
      start: () => Math.max(16, position(hero) - innerHeight * 0.35),
      distance: () => Math.min(hero.clientHeight * 0.44, innerHeight * 0.4),
    },
    {
      element: story,
      start: () => position(story) - innerHeight,
      distance: () => story.clientHeight + innerHeight,
    },
  ];
}

function followScroll(tracks) {
  let frame;
  function update() {
    frame = null;
    for (const { element, start, distance } of tracks) {
      const progress = Math.min(1, Math.max(0, (scrollY - start()) / distance()));
      element.style.setProperty('--travel', progress.toFixed(4));
    }
  }
  function queue() {
    frame ??= requestAnimationFrame(update);
  }
  update();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
  };
}

function loadScript(name, hash) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/${name}.min.js`;
    script.crossOrigin = 'anonymous';
    script.integrity = 'sha384-' + hash;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

async function loadMotion() {
  await loadScript('gsap', 'HOvlOYPIs/zjoIkWUGXkVmXsjr8GuZLV+Q+rcPwmJOVZVpvTSXQChiN4t9Euv9Vc');
  await loadScript('ScrollTrigger', 'P8VzCVnT9NBUkMrpcIZrJbA7EBjJvh/fJS6PmP+4nLIM284DtsImIv8D0fFjIkeh');
  window.gsap.registerPlugin(window.ScrollTrigger);
  return window.gsap;
}

export function initPhotoMotion() {
  const preference = matchMedia('(prefers-reduced-motion: no-preference)');
  const tracks = photoTracks();
  const secondShot = document.querySelector('.hero-dosa');
  // Never cover the lead photo with a broken or partially decoded image.
  secondShot.decode().then(() => secondShot.classList.add('ready')).catch(() => {});

  let library;
  let stop;
  function configure() {
    stop?.();
    stop = undefined;
    if (!preference.matches) return;

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('arrived');
        observer.unobserve(target);
      }
    }, { threshold: 0.1 });
    const targets = document.querySelectorAll(
      '.flavour-strip, .story-image, main h2, .meal-photo-card, .gallery-item'
    );
    targets.forEach(element => observer.observe(element));

    const stopFollowing = followScroll(tracks);
    let context;
    let disposed = false;
    library ??= loadMotion().catch(() => null);
    library.then(gsap => {
      if (disposed || !gsap) return;
      context = gsap.context(() => {
        for (const { element, start, distance } of tracks) {
          gsap.fromTo(element, { '--travel': 0 }, {
            '--travel': 1,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start,
              end: () => start() + distance(),
              scrub: 0.35,
            },
          });
        }
      });
      stopFollowing();
    });

    stop = () => {
      disposed = true;
      observer.disconnect();
      targets.forEach(element => element.classList.remove('arrived'));
      stopFollowing();
      context?.revert();
      tracks.forEach(({ element }) => element.style.removeProperty('--travel'));
    };
  }
  preference.addEventListener('change', configure);
  configure();
}
