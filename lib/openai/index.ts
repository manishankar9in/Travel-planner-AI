import {
  batch1Schema,
  batch2Schema,
  batch3Schema
} from "./schemas";
import OpenAI from "openai";

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is not configured. Please set OPENAI_API_KEY in your .env.local or deployment environment."
    );
  }
  return new OpenAI({ apiKey });
};

const promptSuffix = `generate travel data according to the schema and in json format,
                     do not return anything in your response outside of curly braces, 
                     generate response as per the function schema provided. Dates given,
                     activity preference and travelling with may influence like 50% while generating plan.`;

const callOpenAIApi = (prompt: string, schema: any, description: string) => {
  const openai = getOpenAIClient();
  return openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a helpful travel assistant." },
      { role: "user", content: prompt },
    ],
    functions: [{ name: "set_travel_details", parameters: schema, description }],
    function_call: { name: "set_travel_details" },
  });
};

export const generatebatch1 = (promptText: string) => {
  const prompt = `${promptText}, ${promptSuffix}`;
  const description = `Generate a description of information about a place or location according to the following schema:

  - About the Place:
    - A string containing information about the place, comprising at least 50 words.
  
  - Best Time to Visit:
    - A string specifying the best time to visit the place.
  
  Ensure that the function response adheres to the schema provided and is in JSON format. The response should not contain anything outside of the defined schema.
  `;
  return callOpenAIApi(prompt, batch1Schema, description);
}

type OpenAIInputType = {
  userPrompt: string;
  activityPreferences?: string[] | undefined;
  fromDate?: number | undefined;
  toDate?: number | undefined;
  companion?: string | undefined;
  verifiedAttractions?: { name: string; coordinates: { lat: number; lng: number }; address?: string }[] | undefined;
};

export const generatebatch2 = (inputParams: OpenAIInputType) => {
  const description = `Generate a description of recommendations for an adventurous trip according to the following schema:
  - Top Adventures Activities:
    - An array listing top adventure activities to do, including at least 5 activities.
    - Each activity should be specified along with its location.
  
  - Local Cuisine Recommendations:
    - An array providing recommendations for local cuisine to try during the trip.
  
  - Packing Checklist:
    - An array containing items that should be included in the packing checklist for the trip.
  
  Ensure that the function response adheres to the schema provided and is in JSON format. The response should not contain anything outside of the defined schema.`;
  return callOpenAIApi(getPropmpt(inputParams), batch2Schema, description);
}

export const generatebatch3 = (inputParams: OpenAIInputType) => {
  const description = `Generate a description of a travel itinerary and top places to visit according to the following schema:
  - Itinerary:
    - An array containing details of the itinerary for the specified number of days.
    - Each day's itinerary includes a unique, distinct title reflecting that day's specific places, and non-repetitive activities for morning, afternoon, and evening.
    - NEVER repeat generic headings like "Morning Exploration" across days.
    - Each activity must reference actual attractions and give realistic timings and brief descriptions.
    - Activities are described as follows:
      - Morning, Afternoon, Evening:
        - Each includes an array of itinerary items, where each item has a description and a brief description.
  
  - Top Places to Visit:
    - An array listing the top places to visit along with their coordinates.
    - Use the verified real attractions provided in the prompt. NEVER invent fictional attractions or fake coordinates.
  
  Ensure that the function response adheres to the schema provided and is in JSON format. The response should not contain anything outside of the defined schema.`;
  return callOpenAIApi(getPropmpt(inputParams), batch3Schema, description);
}

const getPropmpt = ({ userPrompt, activityPreferences, companion, fromDate, toDate, verifiedAttractions }: OpenAIInputType) => {
  let prompt = `${userPrompt}, from date-${fromDate} to date-${toDate}`;

  if (companion && companion.length > 0) prompt += `, travelling with-${companion}`;

  if (activityPreferences && activityPreferences.length > 0) prompt += `, activity preferences-${activityPreferences.join(",")}`;

  if (verifiedAttractions && verifiedAttractions.length > 0) {
    const list = verifiedAttractions.slice(0, 8).map((a, i) => `${i + 1}. ${a.name} (lat: ${a.coordinates.lat}, lng: ${a.coordinates.lng})`).join("; ");
    prompt += `, verified real attractions: [${list}]. Use ONLY these verified attractions in the itinerary and top places. Do not fabricate fake attractions.`;
  }

  prompt = `${prompt}, ${promptSuffix}`;
  return prompt;
}