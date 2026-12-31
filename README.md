# Smart Device Checker

A browser extension that answers three questions while you're looking at a smart home product in an online store:

- Does it work offline?
- How locked in to the company would you be?
- Does it work with Home Assistant?

Cameras and doorbells also get a fourth: does the video stay at home?

Click the toolbar button on a product page. The answers link to the full checker at https://stoicpeaktech.com/smart-home/device-checker/, which lists the sources.

## Privacy

See the [privacy policy](https://stoicpeaktech.com/smart-home/device-checker/privacy/). The extension makes no network requests. The device data is built in.

## How it matches a product

The code is in `src/core/match.ts`. It tries these in order:

1. A model number from the page that belongs to a device in the data, when the brand agrees.
2. The brand plus product words, using the rules in `src/core/rules.ts`.
3. The words "Zigbee", "Z-Wave" or "Matter" in the title.

If none fit, it says it isn't sure. A wrong answer is worse than no answer.

`src/core/extract.ts` reads the page. Amazon has its own reader. Other stores are read through the standard product block most of them publish.

## Device data

The website repo is the only place to edit device data. To copy the latest version here:

```sh
npm run sync-data                               # from the site's main branch
npm run sync-data -- ../stoicpeaktech-site      # from a local copy
```

A new entry in `devices.json` needs either a model number or a rule in `rules.ts`, plus an example title in `test/match.test.ts`. The tests fail if one is missing.

## Develop

```sh
npm install
npm test
npm run typecheck
npm run build      # makes dist/
npm run package    # makes smart-device-checker.zip for Chrome and Edge
```

To try it, open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and select `dist`. Edge works the same way at `edge://extensions`.

### Firefox

The Firefox version has the same code. Only the manifest differs. These steps make the exact files in the submitted add-on, in `dist-firefox`:

```sh
npm ci
npm run build:firefox
```

It builds on Linux and macOS with Node 22 or 24 and the npm that comes with it. All build tools come from npm at the versions in `package-lock.json`. The build joins the files in `src` into one `popup.js`. It doesn't shorten or hide the code.

To try it, open `about:debugging`, choose **This Firefox**, then **Load Temporary Add-on**, and select `dist-firefox/manifest.json`. It needs Firefox 142 or newer.

To make the two files for Mozilla, commit first, then run:

```sh
npm run package:firefox   # makes smart-device-checker-firefox.zip
npm run package:source    # makes smart-device-checker-source.zip
```

## Store listing

`store/listing.md` has the text for the Chrome Web Store. `store/listing-edge.md` and `store/listing-firefox.md` cover the other two. The pictures are in `store/screenshots`. To remake them, run `npm run build` and then `python3 store/make-images.py`. It needs Python, Playwright and Chrome.

## Credits

The Zigbee and Z-Wave lists come from Zigbee2MQTT and Z-Wave JS, both under the MIT license. The notices are in `public/LICENSES.txt` and ship with the extension. Neither project is connected with this one.

## Support

Smart Device Checker is free. If it saved you some time or a bad purchase, you can [buy me a coffee](https://buy.stripe.com/eVq28t1T5bptaxW9NR87K00). Tips never affect an answer or a suggestion.

## License

This extension is not open source. You can read the code, but all rights are reserved, except for parts that belong to other projects. See `LICENSE`.
