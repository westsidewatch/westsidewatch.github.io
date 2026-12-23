export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '/index.html' || url.pathname === '/en/' || url.pathname === '/en/index.html') {
      return env.ASSETS.fetch(request);
    }
    const origin = 'https://ad3df5b7.holy-spirit-fm.pages.dev';
    return fetch(origin + url.pathname + url.search, request);
  }
};
