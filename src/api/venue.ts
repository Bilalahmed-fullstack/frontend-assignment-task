import type { Venue } from "../types/venue";

export const fetchVenue = async (url = "/venue.json"): Promise<Venue> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch venue data: ${response.statusText}`);
  }
  return response.json();
};
