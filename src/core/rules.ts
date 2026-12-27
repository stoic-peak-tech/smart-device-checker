// How a store listing maps to an entry in devices.json when no model number matches.
// `brand` must match at the start of the title. `not` keeps out products the entry doesn't cover.
// Being silent is better than being wrong, so keep these narrow.
export interface Rule {
  brand: RegExp;
  need: RegExp;
  not?: RegExp;
}

/** Spare parts name the vacuum they fit. */
const VACUUM_PARTS = /\b(filters|dust bags?|side brush(es)?|accessor(y|ies)|parts|mop (pads?|cloths?)|cleaning solution|cleaning fluid|compatible with (irobot|roomba|roborock|shark|ecovacs|deebot|dreame))\b/i;
const CAMERA = /doorbell|\bcam(era)?\b/i;
const KASA = /^(tp-?link\b.{0,4})?(kasa|tapo)\b/i;
const NEST = /^(google\b.{0,4})?nest\b/i;
const NOT_KASA_PLUG = /camera|\bcam\b|doorbell|vacuum|sensor|lock|thermostat|\bhub\b(?! (required|needed))/i;

export const rules: Record<string, Rule> = {
  "ring-doorbells-cameras": { brand: /^ring\b/i, need: CAMERA },
  "google-nest-doorbells-cameras": { brand: NEST, need: CAMERA },
  "google-nest-learning-thermostat-4": { brand: NEST, need: /learning thermostat.*4th/i },
  "blink-cameras": { brand: /^blink\b/i, need: /doorbell|outdoor|indoor|\bmini\b|\bcam(era)?\b/i, not: /^blink\W+sync module/i },
  "arlo-cameras": { brand: /^arlo\b/i, need: CAMERA },
  "wyze-cameras": { brand: /^wyze\b/i, need: CAMERA },
  "eufy-e340-homebase-3": { brand: /^eufy\b/i, need: /doorbell.*\be340\b|\be340\b.*doorbell/i },
  "eufy-doorbell-c30": { brand: /^eufy\b/i, need: /doorbell.*\bc30\b|\bc30\b.*doorbell/i },
  "reolink-cameras": { brand: /^reolink\b/i, need: /camera|doorbell|\bnvr\b/i, not: /battery|solar|\b4g\b|\blte\b|argus|altas/i },
  "reolink-battery-doorbell-2nd-gen": { brand: /^reolink\b/i, need: /^(?=.*doorbell)(?=.*\bbattery)(?=.*\b(2nd|second) gen)/i },
  "ecobee-thermostats": { brand: /^ecobee\b/i, need: /thermostat/i, not: /sensor.*thermostat/i },
  "honeywell-x8s": { brand: /^honeywell/i, need: /\bx8s\b/i },
  "honeywell-total-connect-comfort": { brand: /^honeywell/i, need: /total connect|smart color thermostat|wi-?fi 9000|rth9585|rth6580|th9320/i },
  "tp-link-kasa-tapo-matter": { brand: KASA, need: /matter/i, not: NOT_KASA_PLUG },
  "tp-link-kasa-tapo": { brand: KASA, need: /plug|outlet|switch|bulb|dimmer|light/i, not: new RegExp(`matter|${NOT_KASA_PLUG.source}`, "i") },
  "shelly-wifi": { brand: /^shelly\b/i, need: /wi-?fi|relay|plug|switch|dimmer|plus|\bpro\b|gen ?[234]/i, not: /z-?wave|\bblu\b/i },
  "philips-hue-bridge": { brand: /^philips\b.{0,4}hue\b/i, need: /light|bulb|lamp|bridge|strip|kit|lumen|outdoor sensor|motion sensor|tap dial|dimmer switch|smart plug/i, not: /secure|camera|doorbell/i },
  "lutron-caseta": { brand: /^lutron\b/i, need: /cas[eé]ta/i },
  "lifx-lights": { brand: /^lifx\b/i, need: /light|bulb|lamp|strip|lumen/i, not: /\bswitch\b/i },
  "wiz-lights": { brand: /^(philips|wiz)\b/i, need: /\bwiz\b/i },
  "meross-matter-homekit": { brand: /^meross\b/i, need: /matter|homekit|apple home/i, not: /garage|thermostat|sensor|bulb|lamp|light strip/i },
  "meross-wifi": { brand: /^meross\b/i, need: /plug|outlet|switch|power strip/i, not: /matter|homekit|apple home/i },
  "august-wifi-smart-lock": { brand: /^august\b/i, need: /wi-?fi smart lock|smart lock.*wi-?fi/i },
  "sonoff-s31-lite-zb": { brand: /^sonoff\b/i, need: /s31.*(zigbee|\bzb\b)|(zigbee|\bzb\b).*s31/i },
  "bond-bridge": { brand: /^bond\b/i, need: /bridge/i },
  "dyson-520": { brand: /^dyson\b/i, need: /\b520\b/ },
  "yale-assure-lock-2": { brand: /^yale\b/i, need: /assure lock 2/i, not: /z-?wave/i },
  "kwikset-halo-select": { brand: /^kwikset\b/i, need: /\bhalo select\b/i },
  "kwikset-halo-wifi": { brand: /^kwikset\b/i, need: /\bhalo\b/i, not: /\bhalo select\b|matter/i },
  "schlage-encode-plus": { brand: /^schlage\b/i, need: /\bencode plus\b/i },
  "schlage-encode": { brand: /^schlage\b/i, need: /\bencode\b/i, not: /\bencode plus\b/i },
  "leviton-decora-wifi-2nd-gen": { brand: /^leviton\b/i, need: /decora smart.*(2nd|second) gen/i, not: /z-?wave|zigbee/i },
  "tapo-cameras": { brand: /^(tp-?link\b.{0,4})?tapo\b/i, need: /\bcam(era)?\b/i, not: /battery|solar|doorbell|\bhub\b|vacuum/i },
  "tapo-battery-doorbells": { brand: /^(tp-?link\b.{0,4})?tapo\b/i, need: /^(?=.*doorbell)(?=.*\b(d225|d235|td25)\b)/i },
  "chamberlain-myq": { brand: /^(chamberlain|lift-?master|myq)\b/i, need: /\bmyq\b|smart garage/i, not: /\b(keypad|remote|doorbell|lock)\b|^(?!.*opener).*camera/i },
  "genie-aladdin-connect": { brand: /^(the )?genie\b/i, need: /aladdin connect/i },
  "konnected-gdo-blaq": { brand: /^konnected\b/i, need: /blaq/i },
  "ratgdo": { brand: /^ratgdo/i, need: /ratgdo/i },
  "meross-garage-homekit": { brand: /^meross\b/i, need: /^(?=.*garage)(?=.*(homekit|apple home))/i },
  "tailwind-iq3": { brand: /^tailwind\b/i, need: /\biq3\b/i },
  "roomba-matter": { brand: /^irobot\b|^roomba\b/i, need: /combo 10 max|\bplus 50[45]\b|\bmax 70[05]\b|\b(roomba|combo) 505\b/i, not: VACUUM_PARTS },
  "roomba-classic": { brand: /^irobot\b|^roomba\b/i, need: /\broomba( combo)? ([ij][1-9]\+?|s9\+?|6\d\d|9[68]\d)(?![\w])/i, not: VACUUM_PARTS },
  "roomba-cloud": { brand: /^irobot\b|^roomba\b/i, need: /\b(roomba|combo|plus) [14]05\b/i, not: VACUUM_PARTS },
  "eufy-vacuums-matter": { brand: /^eufy\b/i, need: /^(?=.*(robot(ic)? vacuum|robovac|omni))(?=.*\b(e25|e28|omni s2|s2 omni|vacuum s2)\b)/i, not: VACUUM_PARTS },
  // The 11S has no Wi-Fi, so there's nothing to lock in.
  "eufy-vacuums": { brand: /^eufy\b/i, need: /robot(ic)? vacuum|robovac/i, not: new RegExp(`${VACUUM_PARTS.source}|\\b(e25|e28|s2|11s)\\b|matter`, "i") },
  "roborock-vacuums": { brand: /^roborock\b/i, need: /robot(ic)? vacuum/i, not: VACUUM_PARTS },
  "ecovacs-deebot": { brand: /^ecovacs\b|^deebot\b/i, need: /robot(ic)? vacuum|deebot/i, not: VACUUM_PARTS },
  "dreame-vacuums": { brand: /^dreame\b/i, need: /robot(ic)? vacuum/i, not: VACUUM_PARTS },
  "shark-robot-vacuums": { brand: /^shark\b/i, need: /robot(ic)? vacuum/i, not: VACUUM_PARTS },
  // Feit and BN-LINK also sell bulbs and timers with no Wi-Fi, so the title has to say smart or Wi-Fi. DAYBETTER strips use another app.
  // Any brand counts if the title says it uses Tuya or the Smart Life app.
  "tuya-wifi": { brand: /^(gosund|treatlife|eightree)\b|^(feit( electric)?|bn-?link)\b(?=.*\b(smart|wi-?fi)\b)|^daybetter\b(?=.*\bsmart\b)(?=.*\bbulbs?\b)|\btuya\b|\bsmart ?life app\b/i, need: /plug|outlet|light|bulb|switch|dimmer/i, not: /matter|zigbee|z-?wave|thread|camera|doorbell|lock|\bhub\b(?! (is )?(not )?(required|needed))|gateway|sensor/i },
  "switchbot": { brand: /^switchbot\b/i, need: /\bbot\b|curtain|blind|shade|lock|meter|sensor|leak detector|plug|switch\b|\bhub\b/i, not: /vacuum|camera|\bcam\b|doorbell|purifier|humidifier|\bk\d\d|\bs\d\d|hub mini(?!.*matter)/i },
  "aqara-hubs": { brand: /^aqara\b/i, need: /\b(m2|m3|m100|m200)\b/i, not: /sensor|lock|camera|doorbell|switch|button|requires|bulb|curtain/i },
  "aqara-thermostat-w200": { brand: /^aqara\b/i, need: /\bw200\b/i, not: /adapter/i },
  "aqara-locks-thread": { brand: /^aqara\b/i, need: /\bu(200|300|400)\b/i, not: /\blite\b/i },
  "aqara-locks-zigbee": { brand: /^aqara\b/i, need: /\bu(50|100)\b/i },
  "opensprinkler": { brand: /^opensprinkler\b/i, need: /opensprinkler/i, not: /expander|enclosure/i },
  "rainbird-lnk": { brand: /^rain ?bird\b/i, need: /\blnk2?\b|wi-?fi/i },
  "rachio": { brand: /^rachio\b/i, need: /sprinkler|controller|irrigation|hose timer/i, not: /enclosure|flow meter/i },
  "orbit-bhyve": { brand: /^(orbit\b.*b-?hyve|b-?hyve)\b/i, need: /sprinkler|timer|controller|irrigation/i },
  "hunter-hydrawise": { brand: /^hunter\b/i, need: /hydrawise/i },
  "wyze-plug": { brand: /^wyze\b/i, need: /\bplugs?\b/i, not: /outdoor|plug-?in|cam|light|bulb/i },
  "amazon-smart-thermostat": { brand: /^amazon\b/i, need: /^amazon\W+smart thermostat/i },
  // Some Cync titles leave out Matter, so there's no rule for the ones without it. Only the old name is safe.
  "cync-matter": { brand: /^(ge\b.{0,20})?cync\b/i, need: /\bM(atter|ATTER)\b/, not: /camera|thermostat|sensor|remote/i },
  "cync-wifi": { brand: /^c by ge\b/i, need: /bulb|light|lamp|plug|strip/i, not: /matter|switch|remote|sensor/i },
  "simplisafe-cameras": { brand: /^simplisafe\b/i, need: CAMERA, not: /\b(system|piece|solar|mount|battery pack)\b/i },
  "govee-plugs": { brand: /^govee\b/i, need: /\bplugs?\b/i, not: /matter|light|lamp|bulb|sensor|plug-?in/i },
  "google-nest-thermostat-2020": { brand: NEST, need: /nest thermostat\b/i, not: /learning|thermostat e\b|sensor/i },
  "amazon-smart-plug": { brand: /^amazon\b/i, need: /^amazon\W+smart plug/i, not: /matter/i },
  "amazon-basics-matter-plug": { brand: /^amazon ?basics\b/i, need: /plug.*matter|matter.*plug/i, not: /strip|outdoor/i },
  "eufy-locks-matter": { brand: /^eufy\b/i, need: /^(?=.*lock)(?=.*\b(e30|e31|c34|e34)\b)/i, not: /camera|video/i },
  "eufy-locks-wifi": { brand: /^eufy\b/i, need: /^(?=.*lock)(?=.*\b(c210|c220)\b)/i, not: /camera|video|matter/i },
  "honeywell-x2s": { brand: /^honeywell/i, need: /\bx2s\b/i },
  // "Sensi Wi-Fi Programmable Thermostat" is an old one without HomeKit, so the word Smart has to be there.
  "sensi-homekit": { brand: /^(copeland\b.{0,4}|emerson\b.{0,4})?sensi\b/i, need: /\bsensi (touch )?smart\b.*thermostat/i, not: /touch 2|\blite\b|sensor/i },
  "sensi-touch-2-lite": { brand: /^(copeland\b.{0,4}|emerson\b.{0,4})?sensi\b/i, need: /\bsensi (touch 2|lite)\b/i, not: /^\W*(copeland\W+)?sensi room sensor/i },
  "mysa-thermostats": { brand: /^mysa\b/i, need: /thermostat/i, not: /sensor/i },
  // Many Levoit machines have no Wi-Fi. The S in the name marks the ones that do.
  "levoit-vesync": { brand: /^levoit\b/i, need: /\b(core [2346]00s|vital [12]00s|classic [23]00s|dual 200s|lv600s|oasismist 1000s|superior 6000s|everestair)(-p)?\b|\bvesync\b/i, not: /filter/i },
  "yolink": { brand: /^yolink\b/i, need: /sensor|alarm|lock|valve|plug|switch|thermo|hygro|timer|siren|outlet|garage|leak/i, not: /local hub|ys1606/i },
  "aqara-zigbee-sensors": { brand: /^aqara\b/i, need: /\b(door (and|&) window|door window|motion|vibration|temperature (and|&) humidity|water leak) sensor\b/i, not: /\bp2\b|\bfp\d|thread|matter|camera|\bkit\b|\bw100\b|lock|thermostat/i },
  "third-reality": { brand: /^third ?reality\b/i, need: /sensor|plug|switch|button|outlet|night light|blind|shade|garage/i, not: /wi-?fi|bridge|matter|speaker|camera/i },
  "broadlink-remotes": { brand: /^broadlink\b/i, need: /\brm4 ?c? ?(mini|pro)\b/i },
  "nanoleaf-panels": { brand: /^nanoleaf\b/i, need: /\b(shapes|lines|elements|canvas|light panels)\b/i, not: /essentials|matter|expansion|mounting|\bskylight\b|\bblocks\b/i },
  "linkind-wifi": { brand: /^linkind\b/i, need: /\b(bulbs?|blubs?)\b/i, not: /matter|zigbee|solar|\bstring\b|\bhub\b/i },
  "sonoff-wifi": { brand: /^sonoff\b/i, need: /\b(s26(r2)?|s40|basic ?r[24]|pow ?r[23]|dual ?r3|ifan0[34])\b/i, not: /zigbee|matter|\blite\b|\bzb/i },
  // One contact or motion sensor alone uses Z-Wave, so it gets no answer here.
  "ring-alarm": { brand: /^ring\b/i, need: /\balarm\b/i, not: /doorbell|\bcam(era)?s?\b|sensor(?!.*(kit|piece))|keypad(?!.*(kit|piece))|kidde|smoke|extender|panic|listener/i },
  "kidde-ring": { brand: /^kidde\b/i, need: /\bring\b/i },
  "x-sense": { brand: /^x-?sense\b/i, need: /\bwi-?fi\b|\bapp\b/i, not: /camera/i },
  "simplisafe-alarm": { brand: /^simplisafe\b/i, need: /security (system|kit)|alarm system|\bpiece (kit|wireless)/i },
  "moen-flo": { brand: /^moen\b/i, need: /\bflo\b.*(water|shutoff|monitor|valve|leak)|smart water (monitor|shut)/i },
  "emporia-vue": { brand: /^emporia\b/i, need: /\bvue\b/i, not: /\bplug|charger/i },
  // The Bolt SE has both Wi-Fi and Matter, even when the title leaves Matter out.
  "ultraloq-matter": { brand: /^(u-?tec\b.{0,4})?ultraloq\b/i, need: /matter|\bbolt se\b/i, not: /z-?wave|bridge/i },
  "ultraloq-wifi": { brand: /^(u-?tec\b.{0,4})?ultraloq\b/i, need: /wi-?fi/i, not: /matter|\bbolt se\b|z-?wave|bridge/i },
  "lockly-zeno": { brand: /^lockly\b/i, need: /\bzeno\b|\bvisage\b/i },
  "lockly-other": { brand: /^lockly\b/i, need: /\b(secure|flex touch|access touch|vision|pin genie)\b/i, not: /zeno|visage|z-?wave|matter|\b(hub|link)\b(?! (is )?(not )?(required|needed))/i },
  "tapo-locks": { brand: /^(tp-?link\b.{0,4})?tapo\b/i, need: /\b(smart |door |wi-?fi )lock\b|deadbolt/i, not: /matter|camera|doorbell/i },
  "desloc-locks": { brand: /^desloc\b/i, need: /^(?=.*lock)(?=.*(wi-?fi|\bapp\b|\bplus\b|gateway))/i },
  "aqara-g410": { brand: /^aqara\b/i, need: /\bg410\b/i },
  "nest-protect-yale": { brand: NEST, need: /\bnest protect\b|\bnest x yale\b/i },
  // Winix and Coway sell plenty with no Wi-Fi, so only the ones known to have it count.
  "winix": { brand: /^winix\b/i, need: /\b(5510|5520|5530|c545|c610|c710|c909|am90|hr1000|t500|t800|9800)\b/i, not: /filter (set|pack|for)|replacement/i },
  "coway-airmega": { brand: /^coway\b/i, need: /airmega (250s|300s|400s|icons)\b/i, not: /filter (set|pack|for)|replacement/i },
  "abode": { brand: /^abode\b/i, need: /security (system|kit)|alarm system/i },
};
