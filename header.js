// Turns the header into liquid glass once the page scrolls under it.
// styles.css draws the glass; this file switches it on and, in Chromium
// browsers, bends the page behind its bottom edge. Others get frosted glass.

const header = document.querySelector('.header');

// On phones the header sticks at a negative top, once its logo has scrolled away
const update = () => {
  const stuckAt = -parseFloat(getComputedStyle(header).top);
  header.classList.toggle('is-stuck', scrollY > stuckAt);
};
addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
update();

// Only Chromium can use an SVG filter as a backdrop
if (/Chrome\//.test(navigator.userAgent)) {
  const BEZEL = 32; // height of the curved bottom edge, in px
  const BEND = 48; // how far the edge shifts what's behind it, in px

  document.body.insertAdjacentHTML('beforeend', `
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="liquid-glass" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
        x="0" y="0" color-interpolation-filters="sRGB">
        <feImage x="0" y="0" preserveAspectRatio="none" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="${BEND * 2}"
          xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </svg>`);
  const filter = document.getElementById('liquid-glass');
  const image = filter.querySelector('feImage');
  const canvas = document.createElement('canvas');
  let size = '';

  // Green holds how far each row shifts up; 128 is not at all
  const drawMap = () => {
    const glass = getComputedStyle(header, '::before');
    const w = Math.round(parseFloat(glass.width));
    const h = Math.round(parseFloat(glass.height));
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;

    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d');
    for (let y = 0; y < h; y++) {
      const edge = Math.max(1 - (h - y - 0.5) / BEZEL, 0);
      context.fillStyle = `rgb(128 ${Math.round(128 - edge ** 2.5 * 127)} 128)`;
      context.fillRect(0, y, w, 1);
    }

    for (const element of [filter, image]) {
      element.setAttribute('width', w);
      element.setAttribute('height', h);
    }
    image.setAttribute('href', canvas.toDataURL());
    header.classList.add('has-refraction');
  };
  new ResizeObserver(drawMap).observe(header);
}
