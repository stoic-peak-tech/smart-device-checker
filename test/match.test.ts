import { describe, expect, it } from "vitest";
import { alternativesTo, devices } from "../src/core/data";
import { matchProduct, notesFor, shortName, type Match } from "../src/core/match";
import { rules } from "../src/core/rules";
import listings from "./listings.json";

const answer = (m: Match) => (m.kind === "reviewed" ? m.device.id : m.kind === "none" ? null : "std");

describe("real store listings", () => {
  // expected: an entry id, "std" for a Zigbee, Z-Wave or Matter answer, or null when the checker has nothing.
  for (const { title, expected, ...rest } of listings as { title: string; model?: string; expected: string | null }[]) {
    it(`${title.slice(0, 80)} -> ${expected}`, () => {
      expect(answer(matchProduct({ title, ...rest }))).toBe(expected);
    });
  }
});

describe("accessories and look-alikes stay silent", () => {
  const cases = [
    "Ring Solar Panel for Battery Doorbell and Cameras",
    "Ring Rechargeable Quick Release Battery Pack",
    "Mount for Ring Video Doorbell, Anti-Theft",
    "Silicone Case for Blink Outdoor 4 Camera",
    "Blink Outdoor 4 Camera Mount, 3 Pack",
    "ecobee SmartSensor for ecobee Thermostats, 2 Pack",
    "Google Nest Temperature Sensor",
    "Lutron Claro Wallplate for Caseta Switches, 1-Gang",
    "Aeotec Smart Home Hub, Works as a SmartThings Hub, Z-Wave, Zigbee, Matter Gateway",
    "Home Assistant Connect ZBT-2 Zigbee and Thread Adapter",
    "Tapo Smart Hub with Chime, H100",
    "Eufy Security E340 Floodlight Cam",
    "Ringke Phone Case",
    "Reolink Video Doorbell Battery, 2K Wireless Doorbell Camera",
    "TP-Link Tapo D210 2K Battery Video Doorbell",
    "eufy Security Video Doorbell C31, 2K, Battery or Wired",
    "eufy Rechargeable Battery Pack for Video Doorbell C31",
    "eufy by Anker, BoostIQ RoboVac 11S MAX, Robot Vacuum Cleaner",
    "iRobot Roomba 205 DustCompactor Vac Robot Vacuum",
    "Roborock Official Side Brush for Roborock Robot Vacuum",
    "Dreame Dust Bags for X50 Ultra Robot Vacuum, 3 Pack",
    "Replacement Filters Compatible with iRobot Roomba j7+",
    "LiftMaster 893MAX 3-Button Remote, myQ Compatible",
    "Shark Stratos Cordless Stick Vacuum",
    "SwitchBot Hub Mini, IR Blaster Smart Remote",
    "SwitchBot K10+ Pro Robot Vacuum",
    "Hunter Ceiling Fan with WiFi, Works with Alexa",
    "Rachio 3 Outdoor Enclosure",
    "GOSUND Smart Camera, Indoor",
    "Aqara C-Wire Adapter for Thermostat Hub W200",
    "Aqara Radiator Thermostat E1, Works with Apple Home",
    "Wyze Plug Outdoor, Dual Outlets",
    "C-Wire Adapter for Amazon Smart Thermostat",
    "Levoit Core 300-P Air Purifier for Home, HEPA Filter",
    "Levoit Core 400S Air Purifier Replacement Filter",
    "Aqara Door and Window Sensor P2, Thread",
    "Ring Alarm Contact Sensor (2nd Gen)",
    "Ring Alarm Range Extender",
    "Kidde Smoke Detector, 10-Year Battery",
    "X-Sense Smoke Detector Alarm, 10-Year Battery",
    "SimpliSafe - Smart Lock Series 2",
    "Nanoleaf Shapes Mounting Plates",
    "Emerson Sensi Wi-Fi Programmable Thermostat",
    "Linkind Smart Solar Spotlights Outdoor SL5, APP Control",
    "YoLink Local Hub YS1606-UC",
    "eufy Video Smart Lock E330",
    "Feit Electric 60 Watt Equivalent A19 LED Light Bulb",
    "Feit Electric Smart Wi-Fi Camera, Indoor",
    "BN-LINK 24 Hour Plug-in Mechanical Timer",
    "DAYBETTER LED Strip Lights 100ft, App Control",
    "Winix 5500-2 Air Purifier with True HEPA",
    "Winix 5530 Replacement Filter",
    "Coway Airmega AP-1512HH Mighty Air Purifier",
    "Coway Airmega 400S Filter Set",
    "Lockly Matter Link Hub",
    "Lockly Secure Link Wi-Fi Hub",
    "Ultraloq Wi-Fi Bridge for UL3",
    "DESLOC Keypad Deadbolt, Keyless Entry",
    "eufy Security SoloCam C210, Wireless Outdoor",
    "eufy Security Indoor Cam C220, 2K Pan and Tilt",
    "eufy Indoor Cam E30, 4K",
    "Replacement Battery Door for Smart Lock",
    "Emporia Smart Plug, Energy Monitoring",
    "Cync Smart Thermostat",
    "Tapo SolarCam C402 Kit, Battery Security Camera",
    "Amazon Basics Smart Plug, Works with Alexa Only",
    "Google Nest Thermostat E",
    "Wall Plate for Google Nest Thermostat 2020",
    "Govee Plug-in Night Light",
    "Kasa Smart Security Camera EC60",
    "Adapter Plate for Schlage Encode",
    "Wi-Fi Smart Plug Works with Ring, Kasa and Alexa",
  ];
  for (const title of cases) it(title, () => expect(answer(matchProduct({ title }))).toBe(null));
});

describe("Matter in the title", () => {
  const standard = (title: string) => {
    const m = matchProduct({ title });
    return m.kind === "standard" ? m.standard : null;
  };
  const yes = [
    "Govee Smart Plug with Matter",
    "TREATLIFE Matter Smart Light Switch, Works with Alexa, No Hub Required",
    "Nanoleaf Matter Essentials Bulb, Thread",
    "Zemismart MATTER Smart Roller Shade Motor",
    "OREiN Matter A19 Bulb, No Extra Hub Needed",
  ];
  const no = [
    "SwitchBot Lock Pro, Supports Matter, Hub Required",
    "SwitchBot Curtain 3, Works with Matter via SwitchBot Hub",
    "Aqara Smart Hub M3, Matter Controller",
    "Amazon Echo Dot Speaker, Matter Controller",
    "Smart Plug, Matter Ready with Future Update",
    "Smart Plug, Matter Support Coming Soon",
    "Outdoor Smart Light That Lasts No matter the Weather",
    "Acme Security Camera with Matter",
    "Acme Robot Vacuum, Works with Matter",
    "Phone Case, Matter Black",
    "Wall Plate for Matter Smart Switches",
  ];
  for (const title of yes) it(title, () => expect(standard(title)).toBe("Matter"));
  for (const title of no) it(`${title} (silent)`, () => expect(standard(title)).toBe(null));
  it("keeps the hand-checked answer when there is one", () => {
    expect(answer(matchProduct({ title: "meross Matter Smart Plug Mini" }))).toBe("meross-matter-homekit");
    expect(answer(matchProduct({ title: "Acme Zigbee and Matter Smart Bulb" }))).toBe("std");
  });
});

describe("details from the page", () => {
  it("adds the brand when the title leaves it out", () => {
    expect(answer(matchProduct({ title: "Smart Thermostat Premium", brand: "ecobee" }))).toBe("ecobee-thermostats");
  });
  it("uses the model number field", () => {
    expect(answer(matchProduct({ title: "Connect Smart Deadbolt", brand: "SCHLAGE", model: "BE469ZP CAM 619" }))).toBe("schlage-be469");
  });
  it("reads a replacement deadbolt as a lock, not a spare part", () => {
    expect(answer(matchProduct({ title: "Smart Lock E31 WiFi Replacement Deadbolt Unlock with eufy App, Keypad - Black", brand: "eufy" }))).toBe("eufy-locks-matter");
  });
  it("knows the Govee lights Home Assistant lists", () => {
    expect(answer(matchProduct({ title: "Govee - Permanent Outdoor Lights Pro 100ft", model: "H706B" }))).toBe("govee-lan-lights");
  });
  it("needs the brand to agree with the model", () => {
    expect(answer(matchProduct({ title: "Acme Widget S31ZB" }))).toBe(null);
  });
  it("handles an empty page", () => {
    expect(answer(matchProduct({ title: "" }))).toBe(null);
  });
});

it("every rule points at a real entry", () => {
  const ids = new Set(devices.map((d) => d.id));
  expect(Object.keys(rules).filter((id) => !ids.has(id))).toEqual([]);
});
describe("every entry can be reached from a realistic title", () => {
  const examples: Record<string, string> = {
    "ultraloq-matter": "ULTRALOQ Bolt SE Smart Lock, Built-in Wi-Fi, Matter Over Thread, Works with Apple Home",
    "ultraloq-wifi": "ULTRALOQ U-Bolt Pro WiFi Smart Lock with Door Sensor",
    "lockly-zeno": "Lockly - Visage Smart Lock Wi-Fi Deadbolt Facial/Keyway/Fingerprint - Satin Nickel",
    "lockly-other": "Lockly - Flex Touch Pro Retrofit Smart Lock - Satin Nickel",
    "tapo-locks": "TP-Link Tapo DL100 Smart Lock",
    "desloc-locks": "DESLOC C100 Plus Smart WiFi Door Lock, Silver",
    "aqara-g410": "Aqara - Video Doorbell Camera - Wired/Battery Powered - Hub G410 Select - Black",
    "nest-protect-yale": "Google Nest Protect Smoke and Carbon Monoxide Detector",
    "winix": "Winix 5530 Air Purifier",
    "coway-airmega": "Coway Airmega 400S Smart Air Purifier",
    "abode": "abode Smart Security Kit (4-Piece)",
    "eufy-locks-matter": "eufy - FamiLock E34 Smart Lock, Palm Vein Recognition, Wi-Fi Deadbolt",
    "eufy-locks-wifi": "eufy - Smart Lock C220, Fingerprint Keyless Wi-Fi Deadbolt",
    "honeywell-x2s": "Honeywell Home - RTH2CWF - Gray",
    "sensi-homekit": "Copeland - Sensi Touch Smart Programmable Wi-Fi Thermostat-Works with Alexa, C-Wire Required - Black",
    "sensi-touch-2-lite": "Sensi Touch 2 Smart Thermostat with Touchscreen",
    "mysa-thermostats": "Mysa - Smart Programmable Wi-Fi Thermostat",
    "levoit-vesync": "Levoit Core 400S-P Smart Air Purifier",
    "yolink": "YoLink Water Leak Sensor 4",
    "aqara-zigbee-sensors": "Aqara Door and Window Sensor, Requires AQARA HUB",
    "third-reality": "THIRDREALITY Zigbee Contact Sensor",
    "broadlink-remotes": "BroadLink RM4 Mini IR Remote",
    "nanoleaf-panels": "Nanoleaf - Lines 60 Degrees Smarter Kit (9 Light Lines)",
    "linkind-wifi": "Linkind Smart Light Bulbs, Work with Alexa & Google Home",
    "sonoff-wifi": "SONOFF S40 WiFi Smart Plug with Energy Monitoring",
    "ring-alarm": "Ring Alarm 8-Piece Kit",
    "kidde-ring": "Kidde - Hardwired Ring App Enabled Smart Smoke & Carbon Monoxide Detector",
    "x-sense": "X-Sense Wi-Fi Water Leak Detector",
    "simplisafe-alarm": "SimpliSafe 8 Piece Wireless Home Security System with Outdoor Camera",
    "moen-flo": "Moen 900-001 Flo Smart Water Monitor and Automatic Shutoff",
    "emporia-vue": "Emporia Vue 3 Energy Monitor",
    "sonoff-s31-lite-zb": "SONOFF S31 Lite 15A Zigbee Smart Plug ETL Certified, 4-Pack",
    "schlage-be469": "Schlage BE469ZP CEN 622 Connect Smart Deadbolt with Alarm",
    "bond-bridge": "BOND Bridge | Works with Alexa, Google Home | Ceiling Fans with Remotes",
    "govee-lan-lights": "Govee Floor Lamp H6078, RGBIC Wi-Fi Corner Lamp",
    "eufy-e340-homebase-3": "eufy Security Video Doorbell E340, Dual Cameras",
    "dyson-520": "Dyson 520 Air Purifier",
    "trane-xl824": "Trane XL824 Smart Control Thermostat",
    "ring-doorbells-cameras": "Ring Battery Doorbell Plus",
    "google-nest-doorbells-cameras": "Google Nest Cam (Outdoor or Indoor, Battery)",
    "google-nest-learning-thermostat-4": "Google Nest Learning Thermostat (4th Gen)",
    "blink-cameras": "Blink Mini 2",
    "arlo-cameras": "Arlo Pro 5S 2K Spotlight Security Camera",
    "wyze-cameras": "WYZE Cam v4 2.5K",
    "eufy-doorbell-c30": "eufy Security Video Doorbell C30, 2K, Battery Powered, No Monthly Fee",
    "reolink-battery-doorbell-2nd-gen": "Reolink Battery Video Doorbell (2nd Gen), 2K 4MP",
    "tapo-battery-doorbells": "Tapo D235 Video Doorbell Camera, Battery or Wired",
    "chamberlain-myq": "Chamberlain MYQ Smart Garage Control, Wireless Garage Hub and Sensor with WiFi & Bluetooth",
    "genie-aladdin-connect": "Genie Garage Door Opener, Belt Drive, with Aladdin Connect",
    "konnected-gdo-blaq": "Konnected Smart Garage Door Opener GDO blaQ",
    "ratgdo": "ratgdo32 Garage Door Control Board",
    "meross-garage-homekit": "meross Smart Garage Door Opener Remote, Compatible with Apple HomeKit",
    "tailwind-iq3": "Tailwind iQ3 Smart Garage Controller",
    "roomba-matter": "iRobot Roomba Max 705 Vac Robot Vacuum + AutoEmpty Dock",
    "roomba-classic": "iRobot Roomba j7+ (7550) Self-Emptying Robot Vacuum",
    "roomba-cloud": "iRobot Roomba 105 Vac Robot Vacuum",
    "eufy-vacuums-matter": "eufy Robot Vacuum Omni E28 with Portable Deep Cleaner",
    "eufy-vacuums": "eufy X10 Pro Omni Robot Vacuum and Mop",
    "roborock-vacuums": "roborock Qrevo Curv Robot Vacuum and Mop",
    "ecovacs-deebot": "ECOVACS DEEBOT X8 PRO OMNI Robot Vacuum and Mop",
    "dreame-vacuums": "DREAME X50 Ultra Robot Vacuum and Mop",
    "shark-robot-vacuums": "Shark AI Ultra Robot Vacuum, with Matrix Clean",
    "tuya-wifi": "GOSUND Smart Plug, WiFi Outlet Works with Alexa and Google Home, No Hub Required",
    "switchbot": "SwitchBot Curtain 3, Automatic Curtain Opener",
    "aqara-hubs": "Aqara Smart Hub M3, Matter Controller",
    "aqara-thermostat-w200": "Aqara Thermostat Hub W200, Matter Smart Thermostat",
    "aqara-locks-thread": "Aqara Smart Lock U200, Matter over Thread",
    "aqara-locks-zigbee": "Aqara Smart Lock U100, Fingerprint Keyless Entry",
    "opensprinkler": "OpenSprinkler 3.3 Smart Sprinkler Controller",
    "rainbird-lnk": "Rain Bird LNK2WIFI LNK2 WiFi Module",
    "rachio": "Rachio 3 Smart Sprinkler Controller, 8 Zone",
    "orbit-bhyve": "Orbit B-hyve XR Smart Sprinkler Timer, 16 Zone",
    "hunter-hydrawise": "Hunter Pro-HC Hydrawise 12 Station Controller",
    "wyze-plug": "Wyze Plug, 2.4GHz WiFi Smart Plug",
    "amazon-smart-thermostat": "Amazon Smart Thermostat, ENERGY STAR certified",
    "cync-matter": "GE Cync A19 Smart LED Light Bulb, Color Changing, Matter Compatible",
    "cync-wifi": "C by GE Smart LED Light Bulbs, Full Color",
    "simplisafe-cameras": "SimpliSafe Outdoor Security Camera Series 2",
    "reolink-cameras": "REOLINK 4K PoE Outdoor Camera RLC-810A",
    "ecobee-thermostats": "ecobee Smart Thermostat Essential",
    "honeywell-total-connect-comfort": "Honeywell Home RTH9585WF1004 Wi-Fi Smart Color Thermostat",
    "honeywell-x8s": "Honeywell Home X8S Smart Thermostat",
    "tp-link-kasa-tapo-matter": "TP-Link Tapo Matter Smart Plug Mini P125M",
    "tp-link-kasa-tapo": "Kasa Smart Light Switch HS200",
    "shelly-wifi": "Shelly 1 Gen4 Smart Relay",
    "philips-hue-bridge": "Philips Hue White and Color Ambiance A19 Bulb",
    "lutron-caseta": "Lutron Caséta Diva Smart Dimmer Switch",
    "lifx-lights": "LIFX Color A19 1100 Lumens Light Bulb",
    "wiz-lights": "WiZ Connected 60W A19 Color Bulb",
    "meross-matter-homekit": "meross Matter Smart Plug Mini",
    "meross-wifi": "meross Smart Plug Mini, Works with Alexa",
    "august-wifi-smart-lock": "August Home, Wi-Fi Smart Lock (4th Generation)",
    "kwikset-halo-wifi": "Kwikset Halo Touch Wi-Fi Fingerprint Smart Lock",
    "kwikset-halo-select": "Kwikset Halo Select Smart Lock, Wi-Fi or Matter over Thread",
    "schlage-encode": "Schlage Encode Smart WiFi Deadbolt BE489WB CEN 622",
    "schlage-encode-plus": "Schlage Encode Plus Smart WiFi Deadbolt BE499WB",
    "leviton-decora-wifi-2nd-gen": "Leviton Decora Smart Switch, Wi-Fi 2nd Gen, D215S-2RW",
    "leviton-decora-wifi-1st-gen": "Leviton DW15S-1BZ Decora Smart Wi-Fi 15A Switch",
    "tapo-cameras": "TP-Link Tapo C120 2K Indoor/Outdoor Wi-Fi Security Camera",
    "govee-plugs": "Govee Smart Plug 15A, WiFi Bluetooth Outlet",
    "google-nest-thermostat-2020": "Google Nest Thermostat - Smart Thermostat for Home",
    "amazon-smart-plug": "Amazon Smart Plug | Works with Alexa",
    "amazon-basics-matter-plug": "Amazon Basics Smart Plug, Works with Matter",
    "yale-assure-lock-2": "Yale Assure Lock 2 Touchscreen with Wi-Fi",
  };
  for (const d of devices) it(d.id, () => expect(answer(matchProduct({ title: examples[d.id] ?? "" }))).toBe(d.id));
});

describe("the name shown in the popup", () => {
  const cases: [string, string | undefined, string][] = [
    ["Kasa Smart Plug HS103P4, Smart Wi-Fi Outlet, Touch Actuator", "Kasa Smart", "Kasa Smart Plug HS103P4"],
    ["Google - Nest Learning Thermostat (4th gen) with Nest Temperature Sensor (2nd gen) - Polished Obsidian", "Google", "Google Nest Learning Thermostat (4th gen) with Nest Temperature Sensor (2nd gen)"],
    ["Smart Thermostat Premium - WiFi", "ecobee", "ecobee Smart Thermostat Premium"],
  ];
  for (const [title, brand, want] of cases) it(want, () => expect(shortName({ title, brand })).toBe(want));
  it("keeps long names short", () => expect(shortName({ title: "word ".repeat(60) }).length).toBeLessThanOrEqual(81));
});

it("knows which listed devices have pairing help", () => {
  const helped = (title: string) => {
    const m = matchProduct({ title });
    return m.kind === "listed" && m.item.hasPairingHelp;
  };
  expect(helped("Zooz Z-Wave On Off Switch ZEN71")).toBe(true);
  expect(helped("SONOFF SNZB-02D Zigbee Temperature Sensor")).toBe(true);
  expect(helped("Linear Z-Wave Wall Dimmer WD500Z-1")).toBe(false);
});

describe("notes that affect only some models", () => {
  const notes = (title: string, model?: string) => {
    const m = matchProduct({ title, model });
    if (m.kind !== "reviewed") throw new Error(`No match for ${title}`);
    return notesFor(m.device, { title, model }).map((h) => h.models?.[0] ?? "everyone");
  };
  const cases: [string, string | undefined, string[]][] = [
    ["Reolink RLC-410W 4MP WiFi Security Camera", undefined, ["RLC-410W"]],
    ["Reolink C1 Pro Indoor Security Camera", undefined, ["RLC-410W"]],
    ["Reolink 4MP Outdoor WiFi Security Camera", "RLC-511W", ["RLC-410W"]],
    ["Reolink RLC-810A 4K PoE Security Camera", undefined, []],
    // A different camera with nearly the same name.
    ["Reolink RLC-511WA 5MP WiFi Security Camera", undefined, []],
    ["Reolink 4K PoE Security Camera", "RLC-810A", []],
    // Nothing here says which model it is, so the note stays.
    ["Reolink 4K PoE Security Camera, IP66, H.265, 256GB", undefined, ["RLC-410W"]],
    ["Reolink 4K PoE Security Camera", "6522345", ["RLC-410W"]],
    ["Reolink 4K PoE Security Camera", "B0ABCD1234", ["RLC-410W"]],
    ["Kasa Smart Plug Mini 15A, EP25P4, 4-Pack", undefined, ["EP25"]],
    ["Kasa Smart Plug KP105, Smart Wi-Fi Outlet", undefined, []],
    ["Kasa Smart Plug HS103P4, Smart Wi-Fi Outlet", undefined, ["HS103"]],
    ["TP-Link Tapo P115 Smart Plug", undefined, []],
    ["SwitchBot Lock Pro", undefined, ["everyone"]],
    ["SwitchBot Curtain 3", undefined, []],
    ["TP-Link Tapo C120 2K Security Camera", undefined, ["C200"]],
    ["TP-Link Tapo C210 Pan Tilt Security Camera", undefined, ["C325WB"]],
    ["TP-Link Tapo C225 Pan Tilt Security Camera", undefined, []],
    ["TP-Link Tapo Pan Tilt Security Camera", undefined, ["C200", "C325WB"]],
    // Account problems affect every model.
    ["Govee Smart Plug 15A, WiFi Bluetooth Outlet", "H5080", ["everyone"]],
  ];
  for (const [title, model, want] of cases) it(`${title} ${model ?? ""}`, () => expect(notes(title, model)).toEqual(want));
  it("names each model in the note or its alert", () => {
    for (const d of devices) for (const h of d.history) for (const m of h.models ?? []) expect(`${h.text} ${h.alert?.affects ?? ""}`).toContain(m);
  });
});

describe("notes that affect only one kind of product on a card", () => {
  const card = devices.find((d) => d.id === "switchbot")!;
  const note = { date: "2026-10-09", text: "A lock flaw", source: "https://example.com", title_words: ["lock", "keypad"] };
  const shown = (title: string, brand?: string) => notesFor({ ...card, history: [note] }, { title, brand }).length === 1;
  for (const title of ["SwitchBot Lock Pro", "SwitchBot Smart Lock Ultra, Fingerprint Door Lock", "SwitchBot Keypad Touch", "SwitchBot Smart Locks 2-Pack"])
    it(`shows it for ${title}`, () => expect(shown(title)).toBe(true));
  for (const title of ["SwitchBot Curtain 3", "SwitchBot Blind Tilt", "SwitchBot Hub 2", "SwitchBot Alarm Clock"])
    it(`leaves it out for ${title}`, () => expect(shown(title)).toBe(false));
  it("reads the title without the brand in it", () => expect(shown("Lock Pro", "SwitchBot")).toBe(true));
});

describe("similar products with less lock-in", () => {
  for (const d of devices.filter((x) => x.alternatives)) {
    it(d.id, () => {
      const others = alternativesTo(d);
      expect(others.length).toBe(d.alternatives?.ids.length);
      for (const o of others) {
        expect(o.verdicts.lock_in).toBe("Low");
        expect(o.lock_in_points).toBeLessThan(d.lock_in_points);
      }
    });
  }
  it("suggests nothing for a product that already has low lock-in", () => {
    for (const d of devices.filter((x) => x.verdicts.lock_in === "Low")) expect(alternativesTo(d)).toEqual([]);
  });
});
