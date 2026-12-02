import mongoose, { Schema, model, models, Document } from "mongoose";

// ─── Activity Item ────────────────────────────────────────────────
const ActivityItemSchema = new Schema({
  itineraryItem: { type: String, required: true },
  briefDescription: { type: String, required: true },
});

// ─── Itinerary Day ────────────────────────────────────────────────
const ItineraryDaySchema = new Schema({
  title: { type: String, required: true },
  activities: {
    morning: [ActivityItemSchema],
    afternoon: [ActivityItemSchema],
    evening: [ActivityItemSchema],
  },
});

// ─── Place to Visit ───────────────────────────────────────────────
const PlaceToVisitSchema = new Schema({
  name: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  address: { type: String },
  rating: { type: Number },
  userRatingCount: { type: Number },
  mapsUri: { type: String },
  photoUrl: { type: String },
  distanceKm: { type: Number },
  isNearby: { type: Boolean, default: false },
  category: { type: String },
});

// ─── Content Generation State ─────────────────────────────────────
const ContentGenerationStateSchema = new Schema({
  imagination: { type: Boolean, default: false },
  abouttheplace: { type: Boolean, default: false },
  adventuresactivitiestodo: { type: Boolean, default: false },
  besttimetovisit: { type: Boolean, default: false },
  itinerary: { type: Boolean, default: false },
  localcuisinerecommendations: { type: Boolean, default: false },
  packingchecklist: { type: Boolean, default: false },
  topplacestovisit: { type: Boolean, default: false },
});

// ─── Plan Schema ──────────────────────────────────────────────────
export interface IPlan extends Document {
  _id: mongoose.Types.ObjectId;
  userId: string; // Supabase user ID
  nameoftheplace: string;
  userPrompt: string;
  abouttheplace: string;
  besttimetovisit: string;
  adventuresactivitiestodo: string[];
  localcuisinerecommendations: string[];
  packingchecklist: string[];
  topplacestovisit: {
    name: string;
    coordinates: { lat: number; lng: number };
    address?: string;
    rating?: number;
    userRatingCount?: number;
    mapsUri?: string;
    photoUrl?: string;
    distanceKm?: number;
    isNearby?: boolean;
    category?: string;
  }[];
  itinerary: {
    title: string;
    activities: {
      morning: { itineraryItem: string; briefDescription: string }[];
      afternoon: { itineraryItem: string; briefDescription: string }[];
      evening: { itineraryItem: string; briefDescription: string }[];
    };
  }[];
  imageUrl?: string | null;
  isGeneratedUsingAI: boolean;
  contentGenerationState: {
    imagination: boolean;
    abouttheplace: boolean;
    adventuresactivitiestodo: boolean;
    besttimetovisit: boolean;
    itinerary: boolean;
    localcuisinerecommendations: boolean;
    packingchecklist: boolean;
    topplacestovisit: boolean;
  };
  // Settings embedded
  activityPreferences: string[];
  fromDate?: number;
  toDate?: number;
  companion?: string;
  isPublished: boolean;
  // Sharing
  sharedWith: string[]; // array of user IDs with access
  sharedAccess?: {
    userId: string;
    email?: string;
    name?: string;
    joinedAt?: Date;
  }[];
  preferredCurrency?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PlanSchema = new Schema<IPlan>(
  {
    userId: { type: String, required: true, index: true },
    nameoftheplace: { type: String, required: true },
    userPrompt: { type: String, required: true },
    abouttheplace: { type: String, default: "" },
    besttimetovisit: { type: String, default: "" },
    adventuresactivitiestodo: [{ type: String }],
    localcuisinerecommendations: [{ type: String }],
    packingchecklist: [{ type: String }],
    topplacestovisit: [PlaceToVisitSchema],
    itinerary: [ItineraryDaySchema],
    imageUrl: { type: String, default: null },
    isGeneratedUsingAI: { type: Boolean, default: false },
    contentGenerationState: { type: ContentGenerationStateSchema, default: () => ({}) },
    activityPreferences: [{ type: String }],
    fromDate: { type: Number },
    toDate: { type: Number },
    companion: { type: String },
    isPublished: { type: Boolean, default: false },
    sharedWith: [{ type: String }],
    sharedAccess: [
      {
        userId: { type: String, required: true },
        email: { type: String },
        name: { type: String },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    preferredCurrency: { type: String, default: "USD" },
  },
  { timestamps: true }
);

export const Plan = models.Plan || model<IPlan>("Plan", PlanSchema);
