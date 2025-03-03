import { getCountriesBySet } from "@/lib/utils";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { MapGeoJSONFeature } from "react-map-gl/dist/esm/types";
import { Country } from "../lib/countries";

export type CountryProperties = MapGeoJSONFeature["properties"];

export type CountryQuestion = {
  name: string;
  iso_3166_1: string;
  bbox: [number, number, number, number];
};

// export const hoveredCountryPropsAtom = atom<CountryProperties | null>(null);
export const clickedCountryPropsAtom = atom<CountryProperties | null>(null);
export const hoveredCountryIdAtom = atom<string | null>(null);

export const isPlayingAtom = atom<boolean>(false);

export const countryInQuestionAtom = atom<CountryQuestion | null>(null);

export const correctCountriesAtom = atom<string[]>([]);
export const errorCountriesAtom = atomWithStorage<string[]>("mistakes", []);

export const playedCountriesAtom = atom<string[]>((get) => {
  return [...get(correctCountriesAtom), ...get(errorCountriesAtom)];
});

export enum RegionSet {
  ALL = "ALL",
  EUROPE = "EUROPE",
  ASIA = "ASIA",
  AMERICAS = "AMERICAS",
  AFRICA = "AFRICA",
  OCEANIA = "OCEANIA",
}

export const questionSetAtom = atom<RegionSet>(RegionSet.ALL);

export const availableCountriesForSetAtom = atom<Country[]>((get) => {
  const set = get(questionSetAtom);
  return getCountriesBySet(set, 2);
});

export type GameState = {
  isPlaying: boolean;
  attempts: number;
  maxAttempts: number;
  showMarkerOnlyOnClick: boolean;
  countryInQuestion: CountryQuestion | null;
  pendingCountries: Country[];
  correctCountries: Country[];
  errorCountries: Country[];
};

export const initialGameState: GameState = {
  isPlaying: false,
  attempts: 0,
  maxAttempts: 1,
  showMarkerOnlyOnClick: true,
  countryInQuestion: null,
  pendingCountries: [],
  correctCountries: [],
  errorCountries: [],
};

export const gameStateAtom = atom<GameState>(initialGameState);
