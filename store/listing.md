# Chrome Web Store listing

Copy each part into the developer dashboard.

## Store listing tab

**Title** (from the manifest): Smart Device Checker

**Summary** (from the manifest): See if a smart home product works offline, how locked in you'd be, and if it works with Home Assistant, before you buy.

**Description:**

Find out what you're getting into before you buy a smart home product.

Open a product page in an online store and click the button. You'll see:

• Does it work offline? Some products stop working when the internet or the company's service goes down.
• How locked in would you be? A score from 0 to 10. It counts things like needing the company's cloud, an account or a paid plan.
• Does it work with Home Assistant? Locally, through the cloud, or only with a community add-on.
• Does the video stay at home? For cameras and doorbells.

It also tells you about known problems, such as a data breach or a security flaw, when there's something worth knowing.

WHERE THE ANSWERS COME FROM
Popular products are checked by hand. Each answer links to a page that shows the reasons and sources. Thousands of Zigbee and Z-Wave devices come from open device lists, and the extension says so when an answer comes from one.

WHEN IT ISN'T SURE
It says so. Not every product is covered, and a wrong answer is worse than no answer.

PRIVATE BY DESIGN
• It reads a page only when you click the button.
• The device data is built in, so it makes no network requests.
• No account, ads, analytics or affiliate links.

Answers can change when a company updates a product, so the extension shows the date of its data. The full checker on the website has the latest.

Made by Stoic Peak Tech LLC, an independent business. It isn't connected with Home Assistant, any store or any device maker.

**Category:** Shopping

**Language:** English (United States)

**Store icon:** `public/icons/128.png`

**Screenshots** (1280 x 800), in this order:
1. `store/screenshots/1-camera-high.png`
2. `store/screenshots/2-works-offline.png`
3. `store/screenshots/3-security-note.png`
4. `store/screenshots/4-z-wave.png`

**Small promo tile** (440 x 280): `store/screenshots/promo-small.png`

**Homepage URL:** https://stoicpeaktech.com/smart-home/device-checker/

**Support URL:** https://github.com/stoic-peak-tech/smart-device-checker/issues

## Privacy tab

**Single purpose:**
Shows whether the smart home product on the current store page works offline, how much it ties you to its maker, and whether it works with Home Assistant.

**Why it needs activeTab:**
When the user clicks the button, the extension reads the product's title, brand and model number from the page they are on. It has no access to any page until then.

**Why it needs scripting:**
It runs one small bundled function on the current page, after the click, to read the product's title, brand and model number. It doesn't change the page.

**Remote code:** No, I am not using remote code.

**Data usage:** Tick "Website content" and nothing else. The extension reads a product's title, brand and model number inside the browser. Nothing is stored or sent, but Google's rules count reading a page as handling data. Then tick the three statements at the bottom. All three are true.

**Privacy policy URL:** https://stoicpeaktech.com/smart-home/device-checker/privacy/

## Test instructions tab

No account is needed.
1. Open a product page for a smart home device in an online store, such as a Reolink wired camera or an ecobee thermostat.
2. Click the Smart Device Checker button.
3. The popup shows the answers. On a page that isn't a product, it asks you to open one. On a product it doesn't know, it says it isn't sure.
