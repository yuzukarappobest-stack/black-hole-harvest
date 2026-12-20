/* Keep the app viewport fixed, including iOS Safari gesture events.
   Do not stop propagation or block single-finger taps, drags or scrolling. */
(() => {
  'use strict';
  const options = { capture: true, passive: false };
  function preventPageZoom(event) {
    if (event.cancelable) event.preventDefault();
  }
  function preventMultiTouchZoom(event) {
    if (event.touches.length > 1) preventPageZoom(event);
  }
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(type, preventPageZoom, options);
  }
  for (const type of ['touchstart', 'touchmove']) {
    document.addEventListener(type, preventMultiTouchZoom, options);
  }
})();
