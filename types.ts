export interface UploadedFile {
  name: string;
  mimeType: string;
  data: string; // Base64 string without prefix
}

export interface UserInputs {
  projectName: string; // User-defined project name
  businessName: string;
  websiteUrl: string;
  industry: string;
  targetMarket: 'B2B' | 'B2C' | 'Both';
  locations: string;
  goal: string;
  offer: string;
  audience: string[]; // Changed to array for multi-select
  budgetAmount: string;
  budgetPeriod: string;
  funnelStage: 'Awareness' | 'Consideration' | 'Conversion';
  tone: string;
  files: UploadedFile[];
  platforms: string[]; // Selected platforms
}

export interface GoogleAdsData {
  top_keywords: string[]; // The 10 most important keywords
  keywords: {
    high_intent: string[];
    mid_intent: string[];
    long_tail: string[];
  };
  negative_keywords: string[];
  audience_targeting: {
    in_market: string[];
    affinity: string[];
    detailed_demographics: string[];
    life_events: string[];
    custom_segments: string[];
    search_themes: string[];
    strategic_note: string;
  };
  ad_copy: {
    headlines: string[]; // Exactly 5, max 30 chars
    long_headline: string; // Exactly 1, max 90 chars
    descriptions: string[]; // Exactly 5, max 90 chars
    call_to_action: string;
  };
}

export interface LinkedInAdVariation {
  short_headline: string;
  long_headline: string;
  primary_text: string;
  cta: string;
}

export interface LinkedInAdsData {
  targeting: {
    titles: string[];
    seniority: string[];
    company_size: string[];
    industries: string[];
  };
  variations: LinkedInAdVariation[];
}

export interface EmailVariation {
  angle: string;
  subject_line: string;
  body_text: string;
  cta: string;
}

export interface EmailCampaignData {
  targeting_notes: string;
  variations: EmailVariation[];
}

export interface CreativeAngles {
  pain_point: string;
  benefit_driven: string;
  roi_driven: string;
  authority: string;
  brand_colors: {
    main: string;
    accent: string;
    reasoning: string;
  };
}

export interface OptimizationData {
  ab_test_recommendation: string;
  budget_split: {
    google_percent: number;
    linkedin_percent: number;
    reasoning: string;
  };
  retargeting_strategy: string;
}

export interface CampaignStrategy {
  objective: string;
  value_proposition: string;
  funnel_alignment: string;
  primary_kpi: string;
}

export interface GeneratedCampaign {
  strategy: CampaignStrategy;
  google_ads?: GoogleAdsData;
  linkedin_ads?: LinkedInAdsData;
  email_campaign?: EmailCampaignData;
  creative_angles: CreativeAngles;
  optimization: OptimizationData;
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  lastModified: number;
  inputs: UserInputs;
  result: GeneratedCampaign | null;
}
