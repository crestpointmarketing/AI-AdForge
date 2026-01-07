import { supabase } from '../lib/supabase';
import { Project, UserInputs } from '../types';

// Helper to map UI budget period to DB enum value
// Matches specific Supabase enum labels "Per Month", "Per Day", "Per Event"
const mapBudgetPeriodToDb = (period: string): string => {
  switch (period) {
    case 'Month': return 'Per Month';
    case 'Day': return 'Per Day';
    case 'Event': return 'Per Event';
    default: return 'Per Month'; // Safe default
  }
};

// Helper to map DB enum value to UI budget period
const mapBudgetPeriodFromDb = (dbPeriod: string | null): string => {
  if (!dbPeriod) return 'Month';

  // Handle exact database values
  if (dbPeriod === 'Per Month') return 'Month';
  if (dbPeriod === 'Per Day') return 'Day';
  if (dbPeriod === 'Per Event') return 'Event';

  // Fallback/Legacy handling
  const lower = dbPeriod.toLowerCase();
  if (lower.includes('month')) return 'Month';
  if (lower.includes('day')) return 'Day';
  if (lower.includes('event') || lower.includes('total')) return 'Event';
  
  return 'Month';
};

// Helper to map UI Funnel Stage to DB enum value
// Matches specific Supabase enum labels with brackets
const mapFunnelStageToDb = (stage: string): string => {
  switch (stage) {
    case 'Awareness': return 'Awareness (Top)';
    case 'Consideration': return 'Consideration (Middle)';
    case 'Conversion': return 'Conversion (Bottom)';
    default: return 'Awareness (Top)';
  }
};

// Helper to map DB Funnel Stage to UI value
const mapFunnelStageFromDb = (dbStage: string | null): UserInputs['funnelStage'] => {
  if (!dbStage) return 'Awareness';

  // Exact match
  if (dbStage === 'Awareness (Top)') return 'Awareness';
  if (dbStage === 'Consideration (Middle)') return 'Consideration';
  if (dbStage === 'Conversion (Bottom)') return 'Conversion';

  // Fallback/Legacy checks
  const lower = dbStage.toLowerCase();
  if (lower.includes('awareness') || lower.includes('top')) return 'Awareness';
  if (lower.includes('consideration') || lower.includes('middle')) return 'Consideration';
  if (lower.includes('conversion') || lower.includes('bottom')) return 'Conversion';

  return 'Awareness';
};

const mapRowToProject = (row: any): Project => {
  const platforms = [];
  if (row.use_google_ads) platforms.push('Google Ads');
  if (row.use_linkedin_ads) platforms.push('LinkedIn Ads');
  if (row.use_email_campaign) platforms.push('Email Campaign');

  // Use helper to map specific DB enum string back to UI type
  const uiFunnelStage = mapFunnelStageFromDb(row.funnel_stage);

  const inputs: UserInputs = {
    projectName: row.project_name || '',
    businessName: row.business_name || '',
    websiteUrl: row.website_url || '',
    industry: row.industry || '',
    targetMarket: (row.target_market === 'B2B' || row.target_market === 'B2C' || row.target_market === 'Both') ? row.target_market : 'Both',
    locations: row.target_locations ? row.target_locations.join(', ') : '',
    goal: row.campaign_goal || '',
    offer: row.product_description || '',
    audience: row.icp_tags || [],
    budgetAmount: row.budget_amount ? row.budget_amount.toString() : '',
    budgetPeriod: mapBudgetPeriodFromDb(row.budget_period),
    funnelStage: uiFunnelStage,
    tone: row.brand_tone || 'Professional',
    files: [], // Files stored in separate table, simplified for this view
    platforms
  };

  // Get latest generation result if exists (sorted by creation date in fetch)
  const latestGen = row.ai_generations?.[0]?.output || null;

  return {
    id: row.id,
    name: row.project_name || row.business_name || 'Untitled',
    createdAt: new Date(row.created_at).getTime(),
    lastModified: new Date(row.updated_at).getTime(),
    inputs,
    result: latestGen
  };
};

export const fetchProjects = async (userId: string): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('campaign_projects')
    .select(`
      *,
      ai_generations (
        output,
        created_at
      )
    `)
    .eq('owner_id', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;

  return (data || []).map(row => {
    // Sort generations to get the latest one
    if (row.ai_generations && Array.isArray(row.ai_generations)) {
      row.ai_generations.sort((a: any, b: any) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
    return mapRowToProject(row);
  });
};

export const saveProjectToDb = async (userId: string, project: Project): Promise<string> => {
  const { inputs } = project;
  
  // Convert UI value to specific DB Enum value
  const dbFunnelStage = mapFunnelStageToDb(inputs.funnelStage);

  // Safely parse budget amount
  const parsedBudget = parseFloat(inputs.budgetAmount);
  const budgetAmountForDb = isNaN(parsedBudget) ? null : parsedBudget;

  // Handle NOT NULL Enum constraints
  // If industry or goal are empty (e.g. initial draft), default to 'Other' to satisfy DB constraint
  const dbIndustry = inputs.industry && inputs.industry.trim() !== '' ? inputs.industry : 'Other';
  const dbGoal = inputs.goal && inputs.goal.trim() !== '' ? inputs.goal : 'Other';

  const projectPayload = {
    owner_id: userId,
    project_name: inputs.projectName || inputs.businessName || 'Untitled',
    status: project.result ? 'Generated' : 'Draft',
    use_google_ads: inputs.platforms.includes('Google Ads'),
    use_linkedin_ads: inputs.platforms.includes('LinkedIn Ads'),
    use_email_campaign: inputs.platforms.includes('Email Campaign'),
    business_name: inputs.businessName.trim() || null,
    website_url: inputs.websiteUrl.trim() || null,
    industry: dbIndustry, // Mandatory Enum
    target_market: inputs.targetMarket, // Mandatory Enum
    target_locations: inputs.locations ? inputs.locations.split(',').map(s => s.trim()).filter(Boolean) : [],
    product_description: inputs.offer.trim() || null,
    icp_tags: inputs.audience || [],
    campaign_goal: dbGoal, // Mandatory Enum
    funnel_stage: dbFunnelStage, // Mandatory Enum
    brand_tone: inputs.tone, // Mandatory Enum
    budget_amount: budgetAmountForDb,
    budget_period: mapBudgetPeriodToDb(inputs.budgetPeriod), // Mandatory Enum
    updated_at: new Date().toISOString()
  };

  let projectId = project.id;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId);

  if (isUuid) {
    const { error } = await supabase
      .from('campaign_projects')
      .update(projectPayload)
      .eq('id', projectId);
    if (error) throw error;
  } else {
    const { data, error } = await supabase
      .from('campaign_projects')
      .insert(projectPayload)
      .select('id')
      .single();
    if (error) throw error;
    projectId = data.id;
  }

  // If we have AI results, populate the ENTIRE schema tree
  if (project.result) {
    const { result } = project;

    // 1. Insert main generation record
    const genPayload = {
      campaign_id: projectId,
      output: result, // Full JSON blob for backup/easy read
      model_name: 'gemini-3-pro-preview',
      objective: result.strategy?.objective,
      primary_kpi: result.strategy?.primary_kpi,
      funnel_alignment: result.strategy?.funnel_alignment,
      core_value_proposition: result.strategy?.value_proposition,
      generation_version: 1,
      prompt: `Platforms: ${inputs.platforms.join(', ')}. Industry: ${inputs.industry}. Goal: ${inputs.goal}.`
    };

    const { data: genData, error: genError } = await supabase
      .from('ai_generations')
      .insert(genPayload)
      .select('id')
      .single();

    if (genError) throw genError;
    const generationId = genData.id;

    // Collection of async operations for child tables
    const batchOperations = [];

    // 2. Brand Identity
    if (result.creative_angles?.brand_colors) {
      batchOperations.push(supabase.from('brand_identity').insert({
        generation_id: generationId,
        main_color: result.creative_angles.brand_colors.main,
        accent_color: result.creative_angles.brand_colors.accent,
        reasoning: result.creative_angles.brand_colors.reasoning
      }));
    }

    // 3. Messaging Angles
    const angles = [];
    if (result.creative_angles.pain_point) angles.push({ generation_id: generationId, angle_type: 'Pain Point', content: result.creative_angles.pain_point });
    if (result.creative_angles.benefit_driven) angles.push({ generation_id: generationId, angle_type: 'Benefit Driven', content: result.creative_angles.benefit_driven });
    if (result.creative_angles.roi_driven) angles.push({ generation_id: generationId, angle_type: 'ROI Driven', content: result.creative_angles.roi_driven });
    if (result.creative_angles.authority) angles.push({ generation_id: generationId, angle_type: 'Authority', content: result.creative_angles.authority });
    
    if (angles.length > 0) {
      batchOperations.push(supabase.from('messaging_angles').insert(angles));
    }

    // 4. Optimization Recommendations
    const opts = [];
    if (result.optimization.ab_test_recommendation) {
      opts.push({ generation_id: generationId, recommendation_type: 'AB Test', content: result.optimization.ab_test_recommendation });
    }
    if (result.optimization.retargeting_strategy) {
      opts.push({ generation_id: generationId, recommendation_type: 'Retargeting', content: result.optimization.retargeting_strategy });
    }
    if (result.optimization.budget_split) {
      const content = `Google: ${result.optimization.budget_split.google_percent}%, LinkedIn: ${result.optimization.budget_split.linkedin_percent}%. ${result.optimization.budget_split.reasoning}`;
      opts.push({ generation_id: generationId, recommendation_type: 'Budget Split', content: content });
    }
    if (opts.length > 0) {
      batchOperations.push(supabase.from('optimization_recommendations').insert(opts));
    }

    // 5. Google Ads Data
    if (result.google_ads) {
      // Keywords
      const kws: any[] = [];
      result.google_ads.top_keywords?.forEach((k: string) => kws.push({ generation_id: generationId, keyword: k, intent: 'Top Priority', is_negative: false }));
      result.google_ads.keywords.high_intent?.forEach((k: string) => kws.push({ generation_id: generationId, keyword: k, intent: 'High Intent', is_negative: false }));
      result.google_ads.keywords.mid_intent?.forEach((k: string) => kws.push({ generation_id: generationId, keyword: k, intent: 'Mid Intent', is_negative: false }));
      result.google_ads.keywords.long_tail?.forEach((k: string) => kws.push({ generation_id: generationId, keyword: k, intent: 'Long Tail', is_negative: false }));
      result.google_ads.negative_keywords?.forEach((k: string) => kws.push({ generation_id: generationId, keyword: k, intent: 'Negative', is_negative: true }));
      
      if (kws.length > 0) batchOperations.push(supabase.from('google_ads_keywords').insert(kws));

      // Assets
      const assets: any[] = [];
      result.google_ads.ad_copy.headlines?.forEach((h: string) => assets.push({ generation_id: generationId, asset_type: 'Headline', content: h, char_count: h.length }));
      result.google_ads.ad_copy.descriptions?.forEach((d: string) => assets.push({ generation_id: generationId, asset_type: 'Description', content: d, char_count: d.length }));
      if (result.google_ads.ad_copy.long_headline) {
        assets.push({ generation_id: generationId, asset_type: 'Long Headline', content: result.google_ads.ad_copy.long_headline, char_count: result.google_ads.ad_copy.long_headline.length });
      }
      if (result.google_ads.ad_copy.call_to_action) {
        assets.push({ generation_id: generationId, asset_type: 'Call to Action', content: result.google_ads.ad_copy.call_to_action, char_count: result.google_ads.ad_copy.call_to_action.length });
      }
      if (assets.length > 0) batchOperations.push(supabase.from('google_ads_assets').insert(assets));
    }

    // 6. LinkedIn Ads Data
    if (result.linkedin_ads) {
      // Targeting
      batchOperations.push(supabase.from('linkedin_targeting').insert({
        generation_id: generationId,
        job_titles: result.linkedin_ads.targeting.titles,
        seniority: result.linkedin_ads.targeting.seniority,
        company_size: result.linkedin_ads.targeting.company_size,
        industries: result.linkedin_ads.targeting.industries
      }));

      // Variations
      const liVars = result.linkedin_ads.variations?.map((v: any) => ({
        generation_id: generationId,
        primary_text: v.primary_text,
        headline: v.short_headline,
        cta: v.cta
      }));
      if (liVars && liVars.length > 0) batchOperations.push(supabase.from('linkedin_ads_variations').insert(liVars));
    }

    // 7. Email Campaign Data
    if (result.email_campaign) {
      const emails = result.email_campaign.variations?.map((v: any) => ({
        generation_id: generationId,
        angle: v.angle,
        subject: v.subject_line,
        body: v.body_text,
        cta: v.cta
      }));
      if (emails && emails.length > 0) batchOperations.push(supabase.from('email_variations').insert(emails));
    }

    // Execute all insertions
    const results = await Promise.all(batchOperations);
    
    // Check for errors in any batch
    const errorResult = results.find(r => r.error);
    if (errorResult) {
      console.error("Partial save error:", errorResult.error);
      throw errorResult.error;
    }
  }

  return projectId;
};

export const deleteProjectFromDb = async (id: string) => {
  const { error } = await supabase.from('campaign_projects').delete().eq('id', id);
  if (error) throw error;
};