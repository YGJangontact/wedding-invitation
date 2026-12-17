// Official schemes: https://guide.ncloud-docs.com/docs/ko/application-maps-url-scheme-vpc
// Android fallback: https://developer.chrome.com/docs/android/intents
// Place and directions links copied from the venue's NAVER listing.
const name = encodeURIComponent('채플웨딩홀 아벤티움');
const lat = 37.5608188, lng = 126.9682259;
export const venueUrl = 'https://map.naver.com/p/entry/place/37117082';
const routeBase = `https://map.naver.com/p/directions/-/3zhfyY,2ALP5N,${name},37117082,PLACE_POI/-/`;
export const routes = [
  {label:'대중교통', url:routeBase+'transit', app:'public'},
  {label:'자가용', url:routeBase+'car', app:'car'},
  {label:'도보', url:routeBase+'walk', app:'walk'},
];

export function mapDestination(webUrl, pageUrl, userAgent, maxTouchPoints = 0) {
  const url = new URL(webUrl);
  if (url.origin !== 'https://map.naver.com') return null;
  const route = routes.find(item => item.url === url.href);
  let action;
  if (url.href === venueUrl) {
    action = `place?lat=${lat}&lng=${lng}&name=${name}`;
  } else if (route) {
    action = `route/${route.app}?dlat=${lat}&dlng=${lng}&dname=${name}`;
  } else if (url.pathname.startsWith('/p/search/')) {
    const query = decodeURIComponent(url.pathname.slice('/p/search/'.length));
    if (!query) return null;
    action = 'search?query=' + encodeURIComponent(query);
  } else return null;
  action += '&appname=' + encodeURIComponent(pageUrl);
  const scheme = 'nmap://' + action;
  if (/Android/i.test(userAgent)) {
    return 'intent://' + action +
      '#Intent;scheme=nmap;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;' +
      'package=com.nhn.android.nmap;S.browser_fallback_url=' + encodeURIComponent(webUrl) + ';end';
  }
  if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)) return scheme;
  return null;
}

// Visibility changes cancel fallback permanently, so returning from Maps never
// unexpectedly replaces the invitation. A second tap cancels the previous attempt.
export function installNaverMapLinks(win = window, doc = document) {
  let cancelPending = () => {};
  const interruptions = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  function onClick(event) {
    cancelPending();
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target?.closest?.('a[href]');
    if (!anchor) return;
    let destination;
    try {
      destination = mapDestination(anchor.href, win.location.origin + win.location.pathname,
        win.navigator.userAgent, win.navigator.maxTouchPoints);
    } catch { return; }
    if (!destination) return; // Desktop and JS-free links retain normal web navigation.
    event.preventDefault();
    const webUrl = anchor.href;
    let timer;
    const cancel = () => {
      win.clearTimeout(timer);
      for (const type of interruptions) doc.removeEventListener(type, cancel, true);
      cancelPending = () => {};
      doc.removeEventListener('visibilitychange', onVisibility);
      win.removeEventListener('pagehide', cancel);
    };
    const onVisibility = () => { if (doc.hidden) cancel(); };
    cancelPending = cancel;
    for (const type of interruptions) doc.addEventListener(type, cancel, {capture:true, passive:true});
    doc.addEventListener('visibilitychange', onVisibility);
    win.addEventListener('pagehide', cancel);
    timer = win.setTimeout(() => {
      cancel();
      if (!doc.hidden) win.location.assign(webUrl);
    }, 2200);
    // Keep the original user gesture; no popup or deferred app launch in Kakao.
    try { win.location.assign(destination); }
    catch { cancel(); win.location.assign(webUrl); }
  }
  // Bubble phase preserves the ATM map's drag-cancellation capture handler.
  doc.addEventListener('click', onClick);
  return () => { cancelPending(); doc.removeEventListener('click', onClick); };
}
