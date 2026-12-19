(() => {
    'use strict';

    const deadline = Date.parse('2027-01-03T15:00:00Z');
    const regularUrl = 'https://buy.stripe.com/bJe8wIbrGelAbAc4wy7N609';
    const saleUrl = 'https://buy.stripe.com/5kQ9AMdzOa5k9s45AC7N60f';
    const header = document.querySelector('header');
    if (!header || Date.now() >= deadline) return;

    const japanese = document.documentElement.lang === 'ja';
    const performancePage = /^performance(?:\.en)?\.html$/.test(location.pathname.split('/').pop());
    const copy = japanese ? {
        title: 'Full Bundle 年末年始セール',
        details: performancePage ? 'Performanceと同じ価格で、Extendedの機能も使えます。'
            : 'ExtendedとPerformanceの全機能を、1つのライセンスで。',
        deadline: '2027年1月3日 23:59（日本時間）まで',
        tax: '価格はUSDです。適用税・通貨換算により決済時の合計が変わる場合があります。',
        buy: 'Full Bundleを購入',
        regular: '通常価格',
    } : {
        title: 'Full Bundle Holiday Sale',
        details: performancePage ? 'Get Extended as well for the same price as Performance.'
            : 'Unlock all Extended and Performance features with one license.',
        deadline: 'Through January 3, 2027, 11:59 PM JST (6:59 AM PST)',
        tax: 'Prices in USD. Applicable taxes and currency conversion may affect the final total.',
        buy: 'Buy Full Bundle',
        regular: 'Regular price',
    };
    const regularPrice = `<del aria-label="${copy.regular} $39" class="text-base font-normal text-neutral-400" style="text-decoration-line: line-through; text-decoration-style: double; text-decoration-thickness: 1px;">$39</del>`;

    const bundleLinks = Array.from(document.querySelectorAll(`a[href="${regularUrl}"]`));
    const priceLabels = Array.from(document.querySelectorAll('[data-yearend-full-bundle-price]'));
    const structuredOffers = new Map();
    for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
        try {
            const structured = JSON.parse(script.textContent);
            if (structured['@type'] !== 'SoftwareApplication' || !Array.isArray(structured.offers)) continue;
            const offer = structured.offers.find(item => item.name === 'Full Bundle' && Number(item.price) === 39);
            if (!offer) continue;
            structuredOffers.set(script, script.textContent);
            offer.price = '29';
            offer.priceValidUntil = '2027-01-03';
            script.textContent = JSON.stringify(structured);
        } catch { /* Keep unrelated or malformed structured data as written. */ }
    }

    const banner = document.createElement('aside');
    banner.id = 'full-bundle-holiday-sale';
    banner.setAttribute('aria-label', copy.title);
    banner.className = 'scroll-mt-24 mx-auto mt-5 max-w-6xl px-4';
    banner.innerHTML = `
      <div class="flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-400/40 bg-indigo-500/10 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <p class="font-semibold text-indigo-200">${copy.title}</p>
          <p class="mt-1 font-semibold">${regularPrice} <strong class="text-2xl text-white">$29</strong> <span class="ml-1">${copy.details}</span></p>
          <p class="mt-2 text-sm text-neutral-300"><time datetime="2027-01-03T23:59:00+09:00">${copy.deadline}</time></p>
          <p class="mt-1 text-xs text-neutral-400">${copy.tax}</p>
        </div>
        <a href="${saleUrl}" target="_blank" rel="noopener noreferrer" class="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500">${copy.buy}</a>
      </div>`;
    header.after(banner);
    const bannerLink = banner.querySelector('a');
    for (const link of bundleLinks) link.href = saleUrl;
    for (const label of priceLabels) label.innerHTML = `${regularPrice} <strong>$29</strong>`;

    let timer;
    function restoreAtDeadline() {
        clearTimeout(timer);
        const remaining = deadline - Date.now();
        if (remaining > 0) {
            timer = setTimeout(restoreAtDeadline, Math.min(remaining, 2147483647));
            return;
        }
        for (const link of bundleLinks) link.href = regularUrl;
        for (const label of priceLabels) label.textContent = '$39';
        for (const [script, original] of structuredOffers) script.textContent = original;
        bannerLink.href = regularUrl;
        banner.remove();
        document.removeEventListener('visibilitychange', restoreAtDeadline);
        window.removeEventListener('pageshow', restoreAtDeadline);
    }

    document.addEventListener('visibilitychange', restoreAtDeadline);
    window.addEventListener('pageshow', restoreAtDeadline);
    restoreAtDeadline();
})();
