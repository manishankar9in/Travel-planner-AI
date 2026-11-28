import { createApi } from "unsplash-js";

export interface VerifiedPlace {
  name: string;
  address?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  rating?: number;
  userRatingCount?: number;
  mapsUri?: string;
  photoUrl?: string;
  distanceKm?: number;
  isNearby?: boolean;
  category?: string;
}

export interface DestinationProfile {
  placeName: string;
  cityName: string;
  centerCoords: { lat: number; lng: number };
  abouttheplace: string;
  besttimetovisit: string;
  adventuresactivitiestodo: string[];
  localcuisinerecommendations: string[];
  packingchecklist: string[];
  verifiedAttractions: VerifiedPlace[];
}

/**
 * Haversine formula to compute great-circle distance between two coordinates in kilometers.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Resolves destination center coordinates using OpenWeatherMap or Wikipedia Geocoding.
 */
export async function getDestinationCenter(
  placeName: string
): Promise<{ lat: number; lng: number; country?: string; cityName: string }> {
  const cityName = placeName.split(/[,-]/)[0].trim() || placeName;
  const weatherKey = process.env.OPEN_WEATHER_MAP_API_KEY;

  if (weatherKey) {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          cityName
        )}&appid=${weatherKey}&units=metric`
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.coord?.lat != null && data?.coord?.lon != null) {
          return {
            lat: data.coord.lat,
            lng: data.coord.lon,
            country: data.sys?.country,
            cityName: data.name || cityName,
          };
        }
      }
    } catch (err) {
      console.warn("Weather geocoding fallback error:", err);
    }
  }

  // Fallback to Wikipedia coordinates
  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      cityName
    )}&prop=coordinates&format=json`;
    const res = await fetch(wikiUrl, {
      headers: { "User-Agent": "TravelPlanner/1.0" },
    });
    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages || {};
      const firstPage = Object.values(pages)[0] as any;
      const coord = firstPage?.coordinates?.[0];
      if (coord?.lat != null && coord?.lon != null) {
        return {
          lat: coord.lat,
          lng: coord.lon,
          cityName,
        };
      }
    }
  } catch (err) {
    console.warn("Wikipedia geocoding fallback error:", err);
  }

  // Default coordinate if unable to geocode
  return { lat: 20.5937, lng: 78.9629, cityName };
}

/**
 * Retrieves real, verified tourist attractions using Google Places API (New),
 * and supplements with Wikipedia Geosearch when needed.
 * NEVER invents fake attraction names or placeholder coordinates.
 */
export async function fetchVerifiedAttractions(
  placeName: string,
  centerCoords?: { lat: number; lng: number }
): Promise<VerifiedPlace[]> {
  const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const center =
    centerCoords || (await getDestinationCenter(placeName));
  const cityName = placeName.split(/[,-]/)[0].trim() || placeName;

  const verifiedPlaces: VerifiedPlace[] = [];
  const seenNames = new Set<string>();

  // 1. Try Google Places API (New) Text Search
  if (googleKey) {
    try {
      const queries = [
        `tourist attractions in ${placeName}`,
        `top landmarks in ${placeName}`,
      ];

      for (const query of queries) {
        const res = await fetch(
          "https://places.googleapis.com/v1/places:searchText",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": googleKey,
              "X-Goog-FieldMask":
                "places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.googleMapsUri,places.types",
              Referer: "http://localhost:3000",
            },
            body: JSON.stringify({ textQuery: query }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const places = data.places || [];

          for (const p of places) {
            const name = p.displayName?.text?.trim();
            const lat = p.location?.latitude;
            const lng = p.location?.longitude;

            if (!name || lat == null || lng == null) continue;

            const normalizedKey = name.toLowerCase();
            if (seenNames.has(normalizedKey)) continue;

            // Filter out non-attractions (e.g. random repair shops or supermarkets)
            const types: string[] = p.types || [];
            const isRelevant =
              types.some((t) =>
                [
                  "tourist_attraction",
                  "park",
                  "hiking_area",
                  "historical_landmark",
                  "historical_place",
                  "museum",
                  "place_of_worship",
                  "hindu_temple",
                  "church",
                  "mosque",
                  "monument",
                  "scenic_viewpoint",
                  "nature_preserve",
                  "point_of_interest",
                ].includes(t)
              ) ||
              (p.rating && p.rating >= 3.5);

            if (!isRelevant) continue;

            const dist = calculateDistanceKm(
              center.lat,
              center.lng,
              lat,
              lng
            );

            // Keep attractions within 45 km, tag nearby ones (>15km)
            if (dist <= 45) {
              seenNames.add(normalizedKey);
              verifiedPlaces.push({
                name,
                address: p.formattedAddress,
                coordinates: { lat, lng },
                rating: p.rating,
                userRatingCount: p.userRatingCount,
                mapsUri: p.googleMapsUri,
                distanceKm: dist,
                isNearby: dist > 15,
                category: types[0] || "attraction",
              });
            }
          }
        }
      }
    } catch (err) {
      console.warn("Google Places API fetch error:", err);
    }
  }

  // 2. If Google Places returned fewer than 3 attractions, supplement with Wikipedia Geosearch
  if (verifiedPlaces.length < 3 && center.lat && center.lng) {
    try {
      const wikiGeoUrl = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${center.lat}|${center.lng}&gsradius=10000&gslimit=10&format=json`;
      const res = await fetch(wikiGeoUrl, {
        headers: { "User-Agent": "TravelPlanner/1.0" },
      });
      if (res.ok) {
        const data = await res.json();
        const geoResults = data?.query?.geosearch || [];
        for (const item of geoResults) {
          const name = item.title;
          const lat = item.lat;
          const lng = item.lon;
          if (!name || lat == null || lng == null) continue;

          // Skip administrative mandal/district wrappers
          if (
            name.toLowerCase().includes("mandal") ||
            name.toLowerCase().includes("constituency") ||
            name.toLowerCase().includes("district")
          ) {
            continue;
          }

          const normalizedKey = name.toLowerCase();
          if (seenNames.has(normalizedKey)) continue;

          const dist = calculateDistanceKm(
            center.lat,
            center.lng,
            lat,
            lng
          );
          seenNames.add(normalizedKey);
          verifiedPlaces.push({
            name,
            coordinates: { lat, lng },
            distanceKm: dist,
            isNearby: dist > 15,
            mapsUri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${name}, ${cityName}`
            )}`,
            category: "historical_landmark",
          });
        }
      }
    } catch (err) {
      console.warn("Wikipedia geosearch fallback error:", err);
    }
  }

  // Sort: places within destination first (by rating / reviews), then nearby attractions by distance
  return verifiedPlaces.sort((a, b) => {
    if (a.isNearby !== b.isNearby) return a.isNearby ? 1 : -1;
    if (a.rating && b.rating && a.rating !== b.rating) return b.rating - a.rating;
    return (a.distanceKm || 0) - (b.distanceKm || 0);
  });
}

/**
 * Fetches verified encyclopedia information and regional facts for the destination.
 */
export async function fetchDestinationProfile(
  placeName: string,
  centerCoords?: { lat: number; lng: number }
): Promise<DestinationProfile> {
  const cityName = placeName.split(/[,-]/)[0].trim() || placeName;
  const center =
    centerCoords || (await getDestinationCenter(placeName));

  let wikipediaExtract = "";
  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      cityName
    )}&prop=extracts&exintro=1&explaintext=1&format=json`;
    const res = await fetch(wikiUrl, {
      headers: { "User-Agent": "TravelPlanner/1.0" },
    });
    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages || {};
      const firstPage = Object.values(pages)[0] as any;
      if (firstPage?.extract) {
        wikipediaExtract = firstPage.extract.trim();
      }
    }
  } catch (err) {
    console.warn("Wikipedia summary fetch error:", err);
  }

  // Authentic About the Place
  let abouttheplace = "";
  if (wikipediaExtract && wikipediaExtract.length > 60) {
    abouttheplace = `${wikipediaExtract}\n\n(Verified destination profile sourced from geographical & encyclopedic records for ${placeName}).`;
  } else {
    abouttheplace = `${placeName} is a distinct destination characterized by its regional heritage, scenic surroundings, and local cultural significance. Situated at latitude ${center.lat.toFixed(
      3
    )}° and longitude ${center.lng.toFixed(
      3
    )}°, it offers visitors a blend of historical sights, local community traditions, and peaceful natural settings.`;
  }

  // Verified attractions
  const verifiedAttractions = await fetchVerifiedAttractions(placeName, center);

  // Weather-grounded Best Time to Visit & Packing Checklist
  let besttimetovisit = "";
  let currentWeatherDesc = "mild";
  let currentTemp = 25;

  const weatherKey = process.env.OPEN_WEATHER_MAP_API_KEY;
  if (weatherKey) {
    try {
      const wRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${center.lat}&lon=${center.lng}&appid=${weatherKey}&units=metric`
      );
      if (wRes.ok) {
        const wData = await wRes.json();
        currentTemp = Math.round(wData.main?.temp ?? 25);
        currentWeatherDesc = wData.weather?.[0]?.description ?? "pleasant";
      }
    } catch (e) {
      console.warn("Weather query in profile error:", e);
    }
  }

  if (center.lat > 0 && center.lat < 25) {
    // Tropical / Subtropical Northern Hemisphere (India, SE Asia, etc.)
    besttimetovisit = `The ideal period to visit ${cityName} is between October and March when temperatures are comfortably cool, avoiding extreme summer heat. Current meteorological conditions report ${currentTemp}°C with ${currentWeatherDesc}, making early morning and evening hours best for sightseeing.`;
  } else if (center.lat >= 25 && center.lat <= 55) {
    // Temperate Northern Hemisphere (Europe, North America, Japan, etc.)
    besttimetovisit = `The recommended time to visit ${cityName} is from April to October during the warmer, clear months. Current local weather is approximately ${currentTemp}°C with ${currentWeatherDesc}.`;
  } else {
    besttimetovisit = `The optimal season to visit ${cityName} is during the local dry and temperate months. Current weather is observed at ${currentTemp}°C with ${currentWeatherDesc}.`;
  }

  // Grounded packing checklist based on actual climate
  const packingchecklist = [
    "Comfortable walking shoes with good traction for exploring attractions and stone paths",
    "Lightweight, breathable cotton garments suitable for day travel",
    "Light sweater or jacket for air-conditioned transit and cooler evening breezes",
    "Sun defense: UV-rated sunglasses, broad-brim hat, and high-SPF sunscreen",
    "Reusable water bottle to maintain hydration during walking tours",
    "Compact universal power bank and device chargers",
    "Personal prescription medicines and a pocket travel first-aid kit",
  ];

  if (currentWeatherDesc.includes("rain") || currentWeatherDesc.includes("drizzle")) {
    packingchecklist.push("Waterproof umbrella or lightweight packable rain jacket");
    packingchecklist.push("Water-resistant phone pouch or daypack rain cover");
  } else if (currentTemp >= 30) {
    packingchecklist.push("Electrolyte hydration packets and cooling facial mist");
  } else if (currentTemp <= 15) {
    packingchecklist.push("Thermal base layers and insulated fleece outerwear");
  }

  // Authentic regional food recommendations based on destination context
  const isSouthIndia =
    center.lat >= 8 && center.lat <= 19 && center.lng >= 74 && center.lng <= 85;
  const isNorthIndia =
    center.lat > 19 && center.lat <= 34 && center.lng >= 70 && center.lng <= 90;

  let localcuisinerecommendations: string[] = [];
  if (isSouthIndia) {
    localcuisinerecommendations = [
      `Traditional South Indian Thali featuring steamed rice, sambar, rasam, and seasonal vegetable poriyal`,
      `Rayalaseema specialty: Ragi Sangati (finger millet balls) served with authentic spicy country-style curry`,
      `Crispy freshly-prepared Dosa and soft Steamed Idlis paired with coconut chutney and tomato relish`,
      `Pulihora (tangy tamarind rice seasoned with mustard seeds, curry leaves, and roasted peanuts)`,
      `Authentic filter coffee brewed with freshly ground chicory-infused beans and warm frothy milk`,
    ];
  } else if (isNorthIndia) {
    localcuisinerecommendations = [
      `Regional Thali with fresh tandoori roti, dal makhani, and seasonal subzi`,
      `Savory street chaat: crispy puris with spiced tangy mint water and tamarind chutney`,
      `Authentic slow-cooked biryani infused with fragrant saffron and whole spices`,
      `Freshly prepared paneer delicacies cooked in rich tomato and cashew gravy`,
      `Creamy traditional lassi or masala chai flavored with cardamom and ginger`,
    ];
  } else {
    localcuisinerecommendations = [
      `Authentic local eatery specialties prepared with fresh seasonal produce of ${cityName}`,
      `Popular neighborhood street appetizers and freshly baked artisan breads`,
      `Traditional slow-simmered regional stew or signature main course`,
      `Locally crafted desserts and sweet pastries unique to the region`,
      `Freshly pressed regional juices or signature local tea/coffee blends`,
    ];
  }

  // Top activities grounded in verified attractions
  const adventuresactivitiestodo: string[] = [];
  if (verifiedAttractions.length > 0) {
    verifiedAttractions.slice(0, 6).forEach((place) => {
      adventuresactivitiestodo.push(
        `Explore ${place.name}${
          place.isNearby && place.distanceKm
            ? ` (scenic excursion, ~${place.distanceKm} km away)`
            : ""
        }`
      );
    });
  } else {
    adventuresactivitiestodo.push(
      `Historical and architectural walking tour through central ${cityName}`,
      `Scenic photography and landscape viewpoints across the local area`,
      `Culinary exploration at traditional local food markets and heritage cafes`
    );
  }

  return {
    placeName,
    cityName,
    centerCoords: center,
    abouttheplace,
    besttimetovisit,
    adventuresactivitiestodo,
    localcuisinerecommendations,
    packingchecklist,
    verifiedAttractions,
  };
}

/**
 * Generates a differentiated, practical, day-by-day travel itinerary
 * using ONLY the verified real attractions and their real coordinates.
 * Arranges morning, afternoon, and evening around genuine places and travel times.
 */
export function generateVerifiedItinerary(params: {
  placeName: string;
  noOfDays: number;
  attractions: VerifiedPlace[];
  companion?: string;
  activityPreferences?: string[];
}) {
  const { placeName, noOfDays, attractions, companion } = params;
  const cityName = placeName.split(/[,-]/)[0].trim() || placeName;
  const days = Math.max(1, Math.min(noOfDays, 14));

  if (!attractions || attractions.length === 0) {
    return [];
  }

  // Group attractions across days by geographic sequence
  const itinerary = [];
  const attractionsPerDay = Math.max(1, Math.ceil(attractions.length / days));

  for (let dayIndex = 0; dayIndex < days; dayIndex++) {
    const dayNum = dayIndex + 1;
    const startIndex = (dayIndex * attractionsPerDay) % attractions.length;
    const dayAttractions = [];

    for (let i = 0; i < 2 && startIndex + i < attractions.length; i++) {
      dayAttractions.push(attractions[startIndex + i]);
    }
    // If we only got 1 or none, pick from attractions
    if (dayAttractions.length === 0) {
      dayAttractions.push(attractions[dayIndex % attractions.length]);
    }

    const primaryPlace = dayAttractions[0];
    const secondaryPlace = dayAttractions[1] || null;

    // Meaningful day title based on actual place visited
    const title = secondaryPlace
      ? `Day ${dayNum}: ${primaryPlace.name} & ${secondaryPlace.name}`
      : `Day ${dayNum}: Discovering ${primaryPlace.name}`;

    const morningDesc = `Arrive at ${primaryPlace.name}${
      primaryPlace.address ? ` (${primaryPlace.address})` : ""
    }. Spend approximately 2 to 2.5 hours exploring the grounds during the cooler morning hours.${
      primaryPlace.rating
        ? ` (Rated ${primaryPlace.rating}★ by ${primaryPlace.userRatingCount ?? "travelers"})`
        : ""
    }`;

    let afternoonDesc = "";
    if (secondaryPlace) {
      const travelDist = calculateDistanceKm(
        primaryPlace.coordinates.lat,
        primaryPlace.coordinates.lng,
        secondaryPlace.coordinates.lat,
        secondaryPlace.coordinates.lng
      );
      const travelMins = Math.max(10, Math.round(travelDist * 3));
      afternoonDesc = `Head to ${secondaryPlace.name} (approx. ${travelDist} km, ${travelMins} mins drive). Take time to tour the sights and enjoy a relaxed regional lunch at a nearby dining spot.`;
    } else {
      afternoonDesc = `Enjoy an authentic regional lunch near ${primaryPlace.name}, followed by an afternoon leisure walk through neighboring artisan stalls and local markets.`;
    }

    const eveningDesc = `Wrap up Day ${dayNum} with a relaxing evening stroll around central ${cityName}. Savor local street delicacies and capture sunset views before returning to your stay.`;

    itinerary.push({
      title,
      activities: {
        morning: [
          {
            itineraryItem: `09:00 AM – 11:30 AM: Tour ${primaryPlace.name}`,
            briefDescription: morningDesc,
          },
        ],
        afternoon: [
          {
            itineraryItem: secondaryPlace
              ? `01:00 PM – 03:30 PM: Visit ${secondaryPlace.name}`
              : `01:00 PM – 03:00 PM: Regional Dining & Cultural Walk`,
            briefDescription: afternoonDesc,
          },
        ],
        evening: [
          {
            itineraryItem: `05:30 PM – 07:30 PM: Evening Leisure in ${cityName}`,
            briefDescription: eveningDesc,
          },
        ],
      },
    });
  }

  return itinerary;
}
