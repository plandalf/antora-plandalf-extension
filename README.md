# Plandalf for Antora

Add a Buy button, inline Checkout or Deadline timer to an AsciiDoc page. Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

Setup guide with screenshots: https://plandalf.com/docs/frameworks/antora

In the playbook directory install the [1.0.0 release](https://github.com/plandalf/antora-plandalf-extension/releases/tag/v1.0.0).

    npm install https://github.com/plandalf/antora-plandalf-extension/releases/download/v1.0.0/antora-plandalf-extension-1.0.0.tgz

Merge this into antora-playbook.yml. Use your shop’s own Plandalf host for Deadline timers.

    antora:
      extensions:
      - require: antora-plandalf-extension
        host: admin.plandalf.dev
        mode: live

Place a block macro on its own line between blank lines. Replace course with a Checkout link or slug. Replace spring with your Timer slug.

    plandalf-button::course[label="Buy now",frame=modal,size=standard,align=left,class=button]

    plandalf-checkout::course[mode=test]

    plandalf-timer::spring[frame=inline]

Use label for Button text, frame for Opens as or Shows as, size for Checkout size, align for Alignment and class for CSS class. Add timer=spring to apply a Deadline timer to a button.
Button text defaults to Buy now. Opens as sets the button action. Choose modal (Centred box), slideout (Panel from the side), bottom (Sheet from the bottom) or fullscreen (Full screen). Checkout size accepts standard, compact, wide or fullscreen. Alignment accepts left, center or right. CSS class styles the button. Shows as sets the timer position. Choose inline (In the page), bar (Floating bar) or banner (Strip at the top of the page).

Leave Mode out for the site default (initially live), or select live or test. For Test, add your site's address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

The visitor’s browser loads https://admin.plandalf.dev/js/plandalf-sdk.js asynchronously once per page with an element. You can replace the host with your shop’s Plandalf subdomain. Only pages containing elements load the script. The script can fetch Checkout and timer data from Plandalf. No server requests to Plandalf or API keys are required. See [content security policy settings](https://plandalf.com/docs/help/troubleshooting#csp).

Build with npx antora antora-playbook.yml. To remove, delete the macros and playbook entry and run npm uninstall antora-plandalf-extension. Otherwise the original macro text may appear on the page.

Tested with Node 24.15.0, Antora 3.2.3 and the default UI using npm test and static builds during tarball installation, reinstallation and removal. In Chrome at 1280 and 390 pixels wide the Buy button opens the Checkout, the inline Checkout fits its column and pages without an element load no script. No test payment was completed. The Deadline timer was checked with a slug that has no timer, so only its placement is tested.

MIT license.
