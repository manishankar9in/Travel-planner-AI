import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const placeName = searchParams.get("placeName");
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon") || searchParams.get("lng");

  const apiKey = process.env.OPEN_WEATHER_MAP_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Weather API key not configured" },
      { status: 500 }
    );
  }

  try {
    let url = "";
    if (lat && lon && !isNaN(Number(lat)) && !isNaN(Number(lon))) {
      url = `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lon)}&appid=${apiKey}&units=metric`;
    } else if (placeName) {
      const cityName = placeName.split(/[,-]/)[0].trim();
      if (!cityName) {
        return NextResponse.json({ error: "Invalid city name" }, { status: 400 });
      }
      url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        cityName
      )}&appid=${apiKey}&units=metric`;
    } else {
      return NextResponse.json(
        { error: "Coordinates (lat, lon) or placeName is required" },
        { status: 400 }
      );
    }

    const response = await fetch(url, { method: "GET", cache: "no-cache" });
    const data = await response.json();

    if (!response.ok || (data.cod && Number(data.cod) >= 400)) {
      return NextResponse.json(
        {
          error: data.message || "Weather data could not be retrieved",
          cod: data.cod || 404,
        },
        { status: data.cod ? Number(data.cod) : 404 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("[GET /api/weather]", error);
    return NextResponse.json(
      { error: "Failed to fetch weather data" },
      { status: 500 }
    );
  }
}
