import { GoogleGenAI, Type } from "@google/genai";
import { UserInputs, GeneratedCampaign } from "../types";

// Component Schemas
const strategySchema = {
  type: Type.OBJECT,
  properties: {
    objective: { type: Type.STRING },
    value_proposition: { type: Type.STRING },
    funnel_alignment: { type: Type.STRING },
    primary_kpi: { type: Type.STRING },
  },
  required: ["objective", "value_proposition", "funnel_alignment", "primary_kpi"],
};

const googleAdsSchema = {
  type: Type.OBJECT,
  properties: {
    top_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
    keywords: {
      type: Type.OBJECT,
      properties: {
        high_intent: { type: Type.ARRAY, items: { type: Type.STRING } },
        mid_intent: { type: Type.ARRAY, items: { type: Type.STRING } },
        long_tail: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["high_intent", "mid_intent", "long_tail"],
    },
    negative_keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
    audience_targeting: {
      type: Type.OBJECT,
      properties: {
        in_market: { type: Type.ARRAY, items: { type: Type.STRING } },
        affinity: { type: Type.ARRAY, items: { type: Type.STRING } },
        detailed_demographics: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Parental status, household income, homeownership, education level" },
        life_events: { type: Type.ARRAY, items: { type: Type.STRING } },
        custom_segments: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Keywords, URLs, or apps related to user interests" },
        search_themes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Guidance for AI-driven campaigns like Performance Max" },
        strategic_note: { type: Type.STRING, description: "Strategic reasoning for these audience selections" },
      },
      required: ["in_market", "affinity", "detailed_demographics", "life_events", "custom_segments", "search_themes", "strategic_note"],
    },
    ad_copy: {
      type: Type.OBJECT,
      properties: {
        headlines: { type: Type.ARRAY, items: { type: Type.STRING } },
        long_headline: { type: Type.STRING },
        descriptions: { type: Type.ARRAY, items: { type: Type.STRING } },
        call_to_action: { type: Type.STRING },
      },
      required: ["headlines", "long_headline", "descriptions", "call_to_action"],
    },
  },
  required: ["top_keywords", "keywords", "negative_keywords", "audience_targeting", "ad_copy"],
};

const linkedinAdsSchema = {
  type: Type.OBJECT,
  properties: {
    targeting: {
      type: Type.OBJECT,
      properties: {
        titles: { type: Type.ARRAY, items: { type: Type.STRING } },
        seniority: { type: Type.ARRAY, items: { type: Type.STRING } },
        company_size: { type: Type.ARRAY, items: { type: Type.STRING } },
        industries: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["titles", "seniority", "company_size", "industries"],
    },
    variations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          short_headline: { type: Type.STRING },
          long_headline: { type: Type.STRING },
          primary_text: { type: Type.STRING },
          cta: { type: Type.STRING },
        },
        required: ["short_headline", "long_headline", "primary_text", "cta"],
      },
    },
  },
  required: ["targeting", "variations"],
};

const emailCampaignSchema = {
  type: Type.OBJECT,
  properties: {
    targeting_notes: { type: Type.STRING, description: "Advice on how to find and segment the email list for these specific emails" },
    variations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          angle: { type: Type.STRING, description: "The psychological angle (e.g., direct, question, compliment)" },
          subject_line: { type: Type.STRING },
          body_text: { type: Type.STRING },
          cta: { type: Type.STRING },
        },
        required: ["angle", "subject_line", "body_text", "cta"],
      },
    },
  },
  required: ["targeting_notes", "variations"],
};

const creativeAnglesSchema = {
  type: Type.OBJECT,
  properties: {
    pain_point: { type: Type.STRING },
    benefit_driven: { type: Type.STRING },
    roi_driven: { type: Type.STRING },
    authority: { type: Type.STRING },
    brand_colors: {
      type: Type.OBJECT,
      properties: {
        main: { type: Type.STRING, description: "Hex code for main color" },
        accent: { type: Type.STRING, description: "Hex code for accent color" },
        reasoning: { type: Type.STRING },
      },
      required: ["main", "accent", "reasoning"],
    },
  },
  required: ["pain_point", "benefit_driven", "roi_driven", "authority", "brand_colors"],
};

const optimizationSchema = {
  type: Type.OBJECT,
  properties: {
    ab_test_recommendation: { type: Type.STRING },
    budget_split: {
      type: Type.OBJECT,
      properties: {
        google_percent: { type: Type.NUMBER },
        linkedin_percent: { type: Type.NUMBER },
        reasoning: { type: Type.STRING },
      },
      required: ["google_percent", "linkedin_percent", "reasoning"],
    },
    retargeting_strategy: { type: Type.STRING },
  },
  required: ["ab_test_recommendation", "budget_split", "retargeting_strategy"],
};

export const generateCampaign = async (inputs: UserInputs): Promise<GeneratedCampaign> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing. Please ensure it is configured in your environment.");

  const ai = new GoogleGenAI({ apiKey });

  const includeGoogle = inputs.platforms.includes("Google Ads");
  const includeLinkedin = inputs.platforms.includes("LinkedIn Ads");
  const includeEmail = inputs.platforms.includes("Email Campaign");

  // Dynamically build the schema
  const properties: Record<string, any> = {
    strategy: strategySchema,
    creative_angles: creativeAnglesSchema,
    optimization: optimizationSchema,
  };
  const required: string[] = ["strategy", "creative_angles", "optimization"];

  if (includeGoogle) {
    properties.google_ads = googleAdsSchema;
    required.push("google_ads");
  }

  if (includeLinkedin) {
    properties.linkedin_ads = linkedinAdsSchema;
    required.push("linkedin_ads");
  }

  if (includeEmail) {
    properties.email_campaign = emailCampaignSchema;
    required.push("email_campaign");
  }

  const campaignSchema = {
    type: Type.OBJECT,
    properties: properties,
    required: required,
  };

  const systemInstruction = `
    You are an AI Ads Generator built for performance marketing.
    Your role is to automatically generate complete, ready-to-launch advertising campaigns for the following platforms: ${inputs.platforms.join(', ')}.
    
    CRITICAL RULES:
    ${includeGoogle ? `
    1. Google Ads Headlines: EXACTLY 5 headlines. MAX 30 characters each.
    2. Google Ads Long Headline: EXACTLY 1 headline. MAX 90 characters.
    3. Google Ads Descriptions: EXACTLY 5 descriptions. MAX 90 characters each.
    4. Google Ads Call to Action: Provide 1 clear CTA (e.g., "Sign Up Now", "Get Started").
    5. Keywords: You MUST provide a dedicated list of the top 10 most important keywords.
    6. Audience Targeting: Suggest highly specific In-Market, Affinity, Detailed Demographics, Life Events, Custom Segments (based on keywords/interests), and Search Themes available in Google Ads. Provide a strategic note explaining the logic based on the user's industry and goal.
    ` : ''}
    ${includeEmail ? `
    7. Email Campaign: Generate 3 high-converting cold email variations to hook the ICP. Focus on brevity, personalization hooks, and a low-friction CTA. Use placeholders like [First Name] and [Company].
    ` : ''}
    8. Brand Colors: Suggest a Main Color and an Accent Color (Hex codes) that fit the industry and psychology.
    
    Output must be clean, structured JSON adhering strictly to the schema.
    Do NOT include emojis in the ad copy itself.
  `;

  const promptText = `
    Generate a complete ads package based on these inputs:
    
    Platforms: ${inputs.platforms.join(', ')}
    Business Name: ${inputs.businessName}
    Website URL: ${inputs.websiteUrl}
    Industry: ${inputs.industry}
    Target Market: ${inputs.targetMarket}
    Target Locations: ${inputs.locations}
    Primary Campaign Goal: ${inputs.goal}
    Product / Service Description: ${inputs.offer}
    Ideal Customer Profile: ${inputs.audience.join(', ')}
    Ad Budget (USD): ${inputs.budgetAmount} per ${inputs.budgetPeriod}
    Funnel Stage: ${inputs.funnelStage}
    Brand Tone: ${inputs.tone}
    
    The output must define:
    - Strategy
    ${includeGoogle ? '- Google Ads (10 top priority keywords, high/mid/long-tail lists, headlines, descriptions, CTA, and highly targeted audience segments covering In-market, Affinity, Detailed Demographics, Life Events, Custom Segments, and Search Themes)' : ''}
    ${includeLinkedin ? '- LinkedIn Assets (Targeting, Variations)' : ''}
    ${includeEmail ? '- Cold Email Campaign (3 variations for outreach, targeting advice)' : ''}
    - Creative Angles
    - Brand Color Suggestions
    - Optimization (Budget split between selected platforms)
  `;

  // Construct parts for the request (text + optional files)
  const parts: any[] = [{ text: promptText }];

  if (inputs.files && inputs.files.length > 0) {
    inputs.files.forEach(file => {
      parts.push({
        inlineData: {
          mimeType: file.mimeType,
          data: file.data
        }
      });
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: campaignSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as GeneratedCampaign;
    }
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Error generating campaign:", error);
    throw error;
  }
};