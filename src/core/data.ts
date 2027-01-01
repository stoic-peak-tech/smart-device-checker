import devicesJson from "../data/devices.json";
import indexJson from "../data/device-index.json";

export interface Device {
  id: string;
  level: string;
  brand: string;
  name: string;
  models: string[];
  /** Models that match but aren't printed, because the list is long. */
  more_models?: string[];
  verdicts: { offline: string; lock_in: string; home_assistant: string };
  lock_in_points: number;
  summary: string;
  /** `models` is there when the news affects only some models, and `title_words` when it affects only one kind of product on the card. */
  history: { date: string; text: string; source: string; models?: string[]; title_words?: string[]; alert?: { affects: string } }[];
  /** Similar products with low lock-in, picked by hand. */
  alternatives?: { ids: string[]; note?: string };
  video_at_home?: { verdict: string; note: string };
}
export interface Listed {
  brand: string;
  model: string;
  description: string;
  standard: "Zigbee" | "Z-Wave";
  /** The site has pairing steps for it, or a link to them. */
  hasPairingHelp: boolean;
}

export const updated: string = devicesJson.updated;
export const devices = devicesJson.devices as unknown as Device[];

export const alternativesTo = (d: Device): Device[] =>
  (d.alternatives?.ids ?? []).flatMap((id) => devices.find((x) => x.id === id) ?? []);

const index = indexJson as unknown as { brands: string[]; items: [number, string, string, 0 | 1, (string | 1)?][] };
export const listed: Listed[] = index.items.map(([b, model, description, s, help]) => ({
  brand: index.brands[b] ?? "",
  model,
  description,
  standard: s === 1 ? "Z-Wave" : "Zigbee",
  hasPairingHelp: Boolean(help),
}));
