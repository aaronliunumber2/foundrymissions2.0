// Switches the large image, and loads YouTube only after a visitor chooses to play a video.
const gallery = document.getElementById('gallery');
const stage = document.getElementById('stage');
if (gallery && stage) {
  const still = [...stage.children];
  const image = document.getElementById('stage-image') as HTMLImageElement | null;
  const blur = document.getElementById('stage-blur') as HTMLImageElement | null;
  const link = document.getElementById('stage-link') as HTMLAnchorElement | null;

  gallery.addEventListener('click', (event) => {
    const target = (event.target as Element).closest<HTMLElement>('.thumb, .poster');
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    for (const thumb of gallery.querySelectorAll('.thumb')) thumb.classList.toggle('on', thumb === target);

    if (target.dataset.video) {
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${target.dataset.video}?autoplay=1`;
      frame.title = 'Mission video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      const outside = document.createElement('a');
      outside.className = 'youtube-link';
      outside.href = `https://www.youtube.com/watch?v=${target.dataset.video}`;
      outside.textContent = 'Watch on YouTube';
      stage.replaceChildren(frame, outside);
    } else if (image && blur && link) {
      stage.replaceChildren(...still);
      const href = (target as HTMLAnchorElement).href;
      image.src = href;
      image.width = Number(target.dataset.w);
      image.height = Number(target.dataset.h);
      image.style.maxWidth = `${Math.round(image.width * 1.4)}px`;
      image.alt = target.getAttribute('aria-label') ?? '';
      blur.src = target.dataset.small!;
      link.href = href;
    }
  });
}
