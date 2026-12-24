# Firefox Add-ons listing

Sign in to addons.mozilla.org with the account that has MintyLink and submit a new add-on, listed on this site.

- **Add-on file:** `smart-device-checker-firefox.zip`
- **Compatibility:** Firefox only. Leave Firefox for Android unticked, because it hasn't been tested there.
- **Do you use tools that generate code?** Yes. Upload `smart-device-checker-source.zip`.

## Describe the add-on

- **Name:** Smart Device Checker
- **Add-on URL:** smart-device-checker

**Summary:**

See if a smart home product works offline, how locked in you'd be, and if it works with Home Assistant, before you buy.

- **Description:** use the one in `listing.md`
- **Experimental:** No
- **Requires payment, non-free services or extra hardware:** No
- **Category:** Shopping
- **Support email:** support@stoicpeaktech.com
- **Support website:** https://github.com/stoic-peak-tech/smart-device-checker/issues
- **License:** All Rights Reserved
- **Privacy policy:** https://stoicpeaktech.com/smart-home/device-checker/privacy/

## Notes to reviewer

No account is needed. Open a product page for a smart home device in an online store, such as a Reolink wired camera or an ecobee thermostat, and click the toolbar button.

The popup reads the product's title, brand and model number from the current tab after the click and compares them with data inside the add-on. It makes no network requests and stores nothing. Its links open our website, and only when clicked.

To build it from the source package: run `npm ci`, then `npm run build:firefox`. The result is in `dist-firefox`. It builds with Node 22 or 24. esbuild joins the TypeScript files into popup.js without minifying it. popup.js is large because it contains the device lists.

## After it's submitted

Add the pictures on the add-on's edit page: the icon (`public/icons/128.png`) and the four numbered screenshots.
