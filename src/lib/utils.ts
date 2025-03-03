import { countries, Country } from "@/lib/countries";
import { RegionSet } from "@/state/game";
import { clsx, type ClassValue } from "clsx";
import { memoize } from "lodash";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getCoords(country: Country) {
  const latitude = (country.bbox[1] + country.bbox[3]) / 2;
  const longitude = (country.bbox[0] + country.bbox[2]) / 2;
  return { latitude, longitude };
}

export const getCountryByIso = memoize((iso: string) => {
  return countries[iso];
});

export const getCountriesBySet = memoize(
  (set: RegionSet, maxCount: number = -1) => {
    const countryObjects =
      maxCount === -1
        ? Object.values(countries)
        : Object.values(countries).slice(0, maxCount);

    if (set === RegionSet.ALL) {
      return countryObjects.filter(
        (country) => country.region !== "Antarctica",
      );
    }

    return countryObjects.filter((country) => {
      return country.region.toLowerCase() === set.toLowerCase();
    });
  },
);

export function prefersDarkMode() {
  return (
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}
