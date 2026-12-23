/** Checkout destinations keyed by internal product id (affiliate go links). */
const leagueCheckout = 'https://zadeyo.com/go/RIJA?to=%2Fproducts%2Fleague-of-legends-accounts&sf=zadeyo';
const ugcCheckout = 'https://zadeyo.com/go/RIJA?to=%2Fproducts%2Fugc&sf=zadeyo';
const cloudDmaCheckout = 'https://zadeyo.com/go/RIJA?to=%2Fproducts%2Fcloud-dma&sf=zadeyo';
const skinChangerCheckout = 'https://zadeyo.com/go/RIJA?to=%2Fproducts%2Fskin-changer&sf=zadeyo';
const hwidSpooferCheckout = 'https://zadeyo.com/go/RIJA?to=%2Fproducts%2Fhwid-spoofer&sf=zadeyo';

export const CHECKOUT_URLS = {
  league: leagueCheckout,
  cloudDma: cloudDmaCheckout,
  skinChanger: skinChangerCheckout,
  hwidSpoofer: hwidSpooferCheckout,
  ugc: ugcCheckout,
};

/** Checkout paths → external product URLs (Node serve, CF _redirects, Astro middleware). */
export const CHECKOUT_PATH_REDIRECTS = new Map([
  ['/go/league', CHECKOUT_URLS.league],
  ['/go/league/', CHECKOUT_URLS.league],
  ['/go/cloud-dma', CHECKOUT_URLS.cloudDma],
  ['/go/cloud-dma/', CHECKOUT_URLS.cloudDma],
  ['/go/skin-changer', CHECKOUT_URLS.skinChanger],
  ['/go/skin-changer/', CHECKOUT_URLS.skinChanger],
  ['/go/hwid-spoofer', CHECKOUT_URLS.hwidSpoofer],
  ['/go/hwid-spoofer/', CHECKOUT_URLS.hwidSpoofer],
  ['/go/ugc', CHECKOUT_URLS.ugc],
  ['/go/ugc/', CHECKOUT_URLS.ugc],
]);

export function resolveCheckoutPathRedirect(pathname) {
  const direct = CHECKOUT_PATH_REDIRECTS.get(pathname);
  if (direct) return direct;

  if (pathname !== '/' && !pathname.endsWith('/')) {
    return CHECKOUT_PATH_REDIRECTS.get(`${pathname}/`) ?? null;
  }

  return null;
}
