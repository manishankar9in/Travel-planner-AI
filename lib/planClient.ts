export async function updatePartOfPlan(
  planId: string,
  key: string,
  data: any
) {
  const res = await fetch(`/api/plans/${planId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, data }),
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.error || "Failed to update plan");
  }
  return res.json();
}

export async function addPlaceToVisit(
  planId: string,
  placeName: string,
  lat: number,
  lng: number
) {
  const res = await fetch(`/api/plans/${planId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newPlace: { name: placeName, coordinates: { lat, lng } } }),
  });
  if (!res.ok) {
    throw new Error("Failed to add place");
  }
  return res.json();
}

export async function addDayInItinerary(planId: string, itineraryDay: any) {
  const res = await fetch(`/api/plans/${planId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itineraryDay }),
  });
  if (!res.ok) {
    throw new Error("Failed to add day to itinerary");
  }
  return res.json();
}

export async function deleteDayInItinerary(planId: string, dayTitle: string) {
  const res = await fetch(`/api/plans/${planId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deleteDay: dayTitle }),
  });
  if (!res.ok) {
    throw new Error("Failed to delete day from itinerary");
  }
  return res.json();
}

export async function deletePlan(planId: string) {
  const res = await fetch(`/api/plans/${planId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error("Failed to delete plan");
  }
  return res.json();
}
