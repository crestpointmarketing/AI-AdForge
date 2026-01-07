import React, { useState, useEffect } from 'react';
import { GeneratedCampaign, LinkedInAdVariation, EmailVariation } from '../types';
import { CheckCircle, Copy, BarChart2, Search, Linkedin, Mail, Lightbulb, TrendingUp, Target, RefreshCw, Users, Palette, MousePointer, Download, ArrowLeft, Edit, Info, Send, UserCheck, Zap, Hash } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface CampaignDisplayProps {
  data: GeneratedCampaign;
  onReset: () => void;
  onBack: () => void;
}

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded-md hover:bg-[#27272a] text-[#71717a] hover:text-[#ededed] transition-colors"
      title="Copy to clipboard"
    >
      {copied ? <CheckCircle className="w-4 h-4 text-[#3ECF8E]" /> : <Copy className="w-4 h-4" />}
    </button>
  );
};

export const CampaignDisplay: React.FC<CampaignDisplayProps> = ({ data, onReset, onBack }) => {
  const [activeTab, setActiveTab] = useState<'strategy' | 'google' | 'linkedin' | 'email' | 'creative' | 'optimization'>('strategy');

  // Ensure active tab is valid when data changes
  useEffect(() => {
    if (activeTab === 'google' && !data.google_ads) {
      setActiveTab('strategy');
    }
    if (activeTab === 'linkedin' && !data.linkedin_ads) {
      setActiveTab('strategy');
    }
    if (activeTab === 'email' && !data.email_campaign) {
      setActiveTab('strategy');
    }
  }, [data, activeTab]);

  // Supabase-like colors for charts
  const budgetData = [
    { name: 'Google Ads', value: data.optimization.budget_split.google_percent, color: '#3ECF8E' },
    { name: 'LinkedIn Ads', value: data.optimization.budget_split.linkedin_percent, color: '#0077B5' },
  ].filter(item => item.value > 0);

  const cardClasses = "bg-[#1c1c1c] rounded-xl border border-[#27272a] overflow-hidden";
  const headerTextClasses = "text-lg font-bold text-white mb-4";
  const subTextClasses = "text-sm text-[#a1a1aa]";

  const handleDownloadCsv = () => {
    const rows = [
      ['Category', 'Sub-Category', 'Item', 'Details'],
      
      // Strategy
      ['Strategy', 'Overview', 'Objective', `"${data.strategy.objective}"`],
      ['Strategy', 'Overview', 'Primary KPI', `"${data.strategy.primary_kpi}"`],
      ['Strategy', 'Overview', 'Funnel Alignment', `"${data.strategy.funnel_alignment}"`],
      ['Strategy', 'Overview', 'Value Proposition', `"${data.strategy.value_proposition}"`],
    ];

    // Google Ads
    if (data.google_ads) {
      rows.push(
        ...data.google_ads.top_keywords.map((kw, i) => ['Google Ads', 'Top 10 Keywords', `Rank ${i + 1}`, kw]),
        ...data.google_ads.keywords.high_intent.map(kw => ['Google Ads', 'Keywords', 'High Intent', kw]),
        ...data.google_ads.keywords.mid_intent.map(kw => ['Google Ads', 'Keywords', 'Mid Intent', kw]),
        ...data.google_ads.keywords.long_tail.map(kw => ['Google Ads', 'Keywords', 'Long Tail', kw]),
        ...data.google_ads.negative_keywords.map(kw => ['Google Ads', 'Keywords', 'Negative', kw]),
        ...data.google_ads.ad_copy.headlines.map((hl, i) => ['Google Ads', 'Ad Copy', `Headline ${i + 1}`, `"${hl}"`]),
        ['Google Ads', 'Ad Copy', 'Long Headline', `"${data.google_ads.ad_copy.long_headline}"`],
        ...data.google_ads.ad_copy.descriptions.map((desc, i) => ['Google Ads', 'Ad Copy', `Description ${i + 1}`, `"${desc}"`]),
        ['Google Ads', 'Ad Copy', 'CTA', `"${data.google_ads.ad_copy.call_to_action}"`],
        ...data.google_ads.audience_targeting.in_market.map(item => ['Google Ads', 'Audience', 'In-Market', item]),
        ...data.google_ads.audience_targeting.affinity.map(item => ['Google Ads', 'Audience', 'Affinity', item]),
        ...data.google_ads.audience_targeting.detailed_demographics.map(item => ['Google Ads', 'Audience', 'Detailed Demographics', item]),
        ...data.google_ads.audience_targeting.life_events.map(item => ['Google Ads', 'Audience', 'Life Event', item]),
        ...data.google_ads.audience_targeting.custom_segments.map(item => ['Google Ads', 'Audience', 'Custom Segment', item]),
        ...data.google_ads.audience_targeting.search_themes.map(item => ['Google Ads', 'Audience', 'Search Theme', item]),
        ['Google Ads', 'Audience', 'Strategic Note', `"${data.google_ads.audience_targeting.strategic_note}"`]
      );
    }

    // LinkedIn Ads
    if (data.linkedin_ads) {
      rows.push(
        ...data.linkedin_ads.targeting.titles.map(t => ['LinkedIn Ads', 'Targeting', 'Job Title', `"${t}"`]),
        ...data.linkedin_ads.targeting.industries.map(i => ['LinkedIn Ads', 'Targeting', 'Industry', `"${i}"`]),
        ...data.linkedin_ads.variations.map((v, i) => ['LinkedIn Ads', 'Ad Variation', `Variation ${i + 1} - Headline`, `"${v.short_headline}"`]),
        ...data.linkedin_ads.variations.map((v, i) => ['LinkedIn Ads', 'Ad Variation', `Variation ${i + 1} - Primary Text`, `"${v.primary_text}"`])
      );
    }

    // Email Campaign
    if (data.email_campaign) {
      rows.push(
        ['Email Campaign', 'General', 'Targeting Notes', `"${data.email_campaign.targeting_notes}"`],
        ...data.email_campaign.variations.flatMap((v, i) => [
          ['Email Campaign', `Variation ${i + 1}`, 'Angle', `"${v.angle}"`],
          ['Email Campaign', `Variation ${i + 1}`, 'Subject', `"${v.subject_line}"`],
          ['Email Campaign', `Variation ${i + 1}`, 'Body', `"${v.body_text}"`],
          ['Email Campaign', `Variation ${i + 1}`, 'CTA', `"${v.cta}"`]
        ])
      );
    }

    // Creative & Colors
    rows.push(
      ['Creative', 'Colors', 'Main Hex', data.creative_angles.brand_colors.main],
      ['Creative', 'Colors', 'Accent Hex', data.creative_angles.brand_colors.accent],
      ['Creative', 'Angles', 'Pain Point', `"${data.creative_angles.pain_point}"`],
      ['Creative', 'Angles', 'Benefit', `"${data.creative_angles.benefit_driven}"`]
    );

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "campaign_strategy.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const tabs = [
    { id: 'strategy', label: 'Strategy', icon: BarChart2, visible: true },
    { id: 'google', label: 'Google Ads', icon: Search, visible: !!data.google_ads },
    { id: 'linkedin', label: 'LinkedIn Ads', icon: Linkedin, visible: !!data.linkedin_ads },
    { id: 'email', label: 'Email', icon: Mail, visible: !!data.email_campaign },
    { id: 'creative', label: 'Angles & Brand', icon: Lightbulb, visible: true },
    { id: 'optimization', label: 'Optimization', icon: TrendingUp, visible: true },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'strategy':
        return (
          <div className="space-y-6 animate-fadeIn">
            <div className={`${cardClasses} p-8 bg-gradient-to-br from-[#1c1c1c] to-[#18181b]`}>
              <h3 className="text-xl font-bold text-white mb-6">Campaign Strategy Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-xs font-semibold text-[#3ECF8E] uppercase tracking-wider mb-2">Objective</h4>
                  <p className="text-[#ededed] text-lg">{data.strategy.objective}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#3ECF8E] uppercase tracking-wider mb-2">Primary KPI</h4>
                  <p className="text-[#ededed] text-lg">{data.strategy.primary_kpi}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#3ECF8E] uppercase tracking-wider mb-2">Funnel Alignment</h4>
                  <p className="text-[#ededed] text-lg">{data.strategy.funnel_alignment}</p>
                </div>
                <div className="col-span-1 md:col-span-2">
                  <h4 className="text-xs font-semibold text-[#3ECF8E] uppercase tracking-wider mb-2">Core Value Proposition</h4>
                  <p className="text-white font-medium text-2xl leading-relaxed">"{data.strategy.value_proposition}"</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'google':
        if (!data.google_ads) return null;
        return (
          <div className="space-y-8 animate-fadeIn">
            {/* Top 10 Keywords - Highlighted Section */}
            <div className={`${cardClasses} p-6 border-l-4 border-l-[#3ECF8E]`}>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-[#3ECF8E]" /> Top 10 Priority Keywords
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.google_ads.top_keywords?.map((kw, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-[#27272a]/50 rounded border border-[#3f3f46] hover:border-[#3ECF8E] transition-colors group">
                     <div className="flex items-center gap-3">
                       <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#3ECF8E]/20 text-[#3ECF8E] text-xs font-bold flex items-center justify-center">
                         {i + 1}
                       </span>
                       <span className="text-sm font-medium text-white">{kw}</span>
                     </div>
                     <CopyButton text={kw} />
                  </div>
                ))}
              </div>
            </div>

            {/* Other Keywords Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className={`${cardClasses} p-6`}>
                <h4 className="font-bold text-white mb-4 flex items-center justify-between">
                  High Intent
                  <span className="text-[10px] font-bold bg-[#3ECF8E]/20 text-[#3ECF8E] px-2 py-0.5 rounded-full border border-[#3ECF8E]/30">HOT</span>
                </h4>
                <ul className="space-y-3">
                  {data.google_ads.keywords.high_intent.map((kw, i) => (
                    <li key={i} className="text-sm text-[#d4d4d8] flex justify-between items-center group">
                      {kw} <CopyButton text={kw} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`${cardClasses} p-6`}>
                <h4 className="font-bold text-white mb-4">Mid Intent</h4>
                <ul className="space-y-3">
                  {data.google_ads.keywords.mid_intent.map((kw, i) => (
                    <li key={i} className="text-sm text-[#d4d4d8] flex justify-between items-center">
                      {kw} <CopyButton text={kw} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`${cardClasses} p-6`}>
                <h4 className="font-bold text-white mb-4">Long Tail</h4>
                <ul className="space-y-3">
                  {data.google_ads.keywords.long_tail.map((kw, i) => (
                    <li key={i} className="text-sm text-[#d4d4d8] flex justify-between items-center">
                      {kw} <CopyButton text={kw} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Negative Keywords */}
             <div className={`${cardClasses} p-6`}>
                <h4 className="font-bold text-red-400 mb-3">Negative Keywords (Exclusions)</h4>
                <div className="flex flex-wrap gap-2">
                  {data.google_ads.negative_keywords.map((kw, i) => (
                    <span key={i} className="px-3 py-1 bg-red-900/10 border border-red-900/30 text-red-400 rounded-md text-xs">
                      {kw}
                    </span>
                  ))}
                </div>
             </div>
             
             {/* Audience Targeting Expansion */}
            <div className={`${cardClasses} p-6`}>
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#3ECF8E]" /> Audience Targeting Strategy
              </h3>
              
              <div className="mb-8 p-4 bg-[#18181b] border border-[#27272a] rounded-lg flex gap-3 items-start">
                <Info className="w-5 h-5 text-[#3ECF8E] flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-[#71717a] uppercase mb-1">Targeting Methodology</h4>
                  <p className="text-sm text-[#d4d4d8] leading-relaxed italic">
                    {data.google_ads.audience_targeting.strategic_note}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Search Themes Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#3ECF8E] uppercase flex items-center gap-2 pb-1 border-b border-[#27272a]">
                    <Hash className="w-3.5 h-3.5" /> Search Themes (PMax)
                  </h4>
                  <ul className="space-y-2">
                    {data.google_ads.audience_targeting.search_themes.map((theme, i) => (
                      <li key={i} className="text-sm text-[#d4d4d8] flex items-center gap-2">
                        <div className="w-1 h-1 bg-[#3ECF8E] rounded-full"></div>
                        {theme}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Custom Segments Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#3ECF8E] uppercase flex items-center gap-2 pb-1 border-b border-[#27272a]">
                    <Zap className="w-3.5 h-3.5" /> Custom Segments
                  </h4>
                  <ul className="space-y-2">
                    {data.google_ads.audience_targeting.custom_segments.map((segment, i) => (
                      <li key={i} className="text-sm text-[#d4d4d8] flex items-center gap-2">
                        <div className="w-1 h-1 bg-[#3ECF8E] rounded-full"></div>
                        {segment}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* In-Market Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#3ECF8E] uppercase flex items-center gap-2 pb-1 border-b border-[#27272a]">
                    <Target className="w-3.5 h-3.5" /> In-Market Segments
                  </h4>
                  <ul className="space-y-2">
                    {data.google_ads.audience_targeting.in_market.map((item, i) => (
                      <li key={i} className="text-sm text-[#d4d4d8] flex items-center gap-2">
                        <div className="w-1 h-1 bg-[#3ECF8E] rounded-full"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Affinity Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#71717a] uppercase flex items-center gap-2 pb-1 border-b border-[#27272a]">
                    <Palette className="w-3.5 h-3.5" /> Affinity Audiences
                  </h4>
                  <ul className="space-y-2">
                    {data.google_ads.audience_targeting.affinity.map((item, i) => (
                      <li key={i} className="text-sm text-[#a1a1aa] flex items-center gap-2">
                        <div className="w-1 h-1 bg-[#52525b] rounded-full"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Detailed Demographics */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#71717a] uppercase flex items-center gap-2 pb-1 border-b border-[#27272a]">
                    <UserCheck className="w-3.5 h-3.5" /> Detailed Demographics
                  </h4>
                  <ul className="space-y-2">
                    {data.google_ads.audience_targeting.detailed_demographics.map((item, i) => (
                      <li key={i} className="text-sm text-[#a1a1aa] flex items-center gap-2">
                        <div className="w-1 h-1 bg-[#52525b] rounded-full"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Life Events */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#71717a] uppercase flex items-center gap-2 pb-1 border-b border-[#27272a]">
                    <RefreshCw className="w-3.5 h-3.5" /> Relevant Life Events
                  </h4>
                  <ul className="space-y-2">
                    {data.google_ads.audience_targeting.life_events.map((item, i) => (
                      <li key={i} className="text-sm text-[#a1a1aa] flex items-center gap-2">
                        <div className="w-1 h-1 bg-[#52525b] rounded-full"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Ad Copy */}
            <div>
              <h3 className={headerTextClasses}>Responsive Search Ad Assets</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  {/* Headlines */}
                  <div>
                    <h4 className="text-xs font-bold text-[#71717a] mb-3 uppercase">Headlines (5 variations, 30 chars)</h4>
                    <div className="bg-[#18181b] rounded-md border border-[#27272a] divide-y divide-[#27272a]">
                      {data.google_ads.ad_copy.headlines.map((hl, i) => (
                        <div key={i} className="p-3 flex justify-between items-center hover:bg-[#27272a] transition-colors">
                          <span className="text-sm text-[#e4e4e7]">{hl}</span>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-mono ${hl.length > 30 ? 'text-red-400' : 'text-[#52525b]'}`}>{hl.length}/30</span>
                            <CopyButton text={hl} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Long Headline */}
                  <div>
                    <h4 className="text-xs font-bold text-[#71717a] mb-3 uppercase">Long Headline (90 chars)</h4>
                    <div className="bg-[#18181b] rounded-md border border-[#27272a] p-3 hover:bg-[#27272a] transition-colors flex justify-between items-start gap-4">
                      <span className="text-sm text-[#e4e4e7] leading-snug">{data.google_ads.ad_copy.long_headline}</span>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                         <span className={`text-[10px] font-mono ${data.google_ads.ad_copy.long_headline.length > 90 ? 'text-red-400' : 'text-[#52525b]'}`}>
                           {data.google_ads.ad_copy.long_headline.length}/90
                         </span>
                         <CopyButton text={data.google_ads.ad_copy.long_headline} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                   {/* Descriptions */}
                   <div>
                     <h4 className="text-xs font-bold text-[#71717a] mb-3 uppercase">Descriptions (5 variations, 90 chars)</h4>
                     <div className="bg-[#18181b] rounded-md border border-[#27272a] divide-y divide-[#27272a]">
                      {data.google_ads.ad_copy.descriptions.map((desc, i) => (
                        <div key={i} className="p-3 hover:bg-[#27272a] transition-colors">
                          <div className="flex justify-between items-start mb-1 gap-2">
                             <p className="text-sm text-[#e4e4e7]">{desc}</p>
                             <CopyButton text={desc} />
                          </div>
                           <span className={`text-[10px] font-mono block text-right ${desc.length > 90 ? 'text-red-400' : 'text-[#52525b]'}`}>{desc.length}/90</span>
                        </div>
                      ))}
                    </div>
                   </div>

                   {/* CTA */}
                   <div>
                     <h4 className="text-xs font-bold text-[#71717a] mb-3 uppercase flex items-center gap-2">
                       <MousePointer className="w-3 h-3" /> Call to Action
                     </h4>
                     <div className="inline-block px-4 py-2 bg-[#3ECF8E]/10 text-[#3ECF8E] rounded-md font-bold text-sm border border-[#3ECF8E]/20">
                       {data.google_ads.ad_copy.call_to_action}
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'linkedin':
        if (!data.linkedin_ads) return null;
        return (
          <div className="space-y-8 animate-fadeIn">
            {/* Targeting */}
            <div className={`${cardClasses} p-6`}>
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-[#0077B5]" /> Audience Targeting
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <h4 className="text-xs font-bold text-[#71717a] uppercase mb-2">Job Titles</h4>
                  <ul className="list-disc list-inside text-sm text-[#d4d4d8] space-y-1">
                    {data.linkedin_ads.targeting.titles.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#71717a] uppercase mb-2">Seniority</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.linkedin_ads.targeting.seniority.map((s, i) => (
                      <span key={i} className="px-2 py-1 bg-[#27272a] border border-[#3f3f46] rounded text-xs text-[#d4d4d8]">{s}</span>
                    ))}
                  </div>
                </div>
                 <div>
                  <h4 className="text-xs font-bold text-[#71717a] uppercase mb-2">Company Size</h4>
                   <div className="flex flex-wrap gap-2">
                    {data.linkedin_ads.targeting.company_size.map((s, i) => (
                      <span key={i} className="px-2 py-1 bg-[#27272a] border border-[#3f3f46] rounded text-xs text-[#d4d4d8]">{s}</span>
                    ))}
                  </div>
                </div>
                 <div>
                  <h4 className="text-xs font-bold text-[#71717a] uppercase mb-2">Industries</h4>
                  <ul className="list-disc list-inside text-sm text-[#d4d4d8] space-y-1">
                    {data.linkedin_ads.targeting.industries.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
              </div>
            </div>

            {/* Ad Variations */}
            <div className="space-y-6">
              <h3 className={headerTextClasses}>Ad Variations</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {data.linkedin_ads.variations.map((variation: LinkedInAdVariation, idx: number) => {
                  const combinedHeadlineText = [
                    variation.short_headline,
                    variation.long_headline,
                  ].filter(Boolean).join('\n\n');

                  return (
                    <div key={idx} className={`${cardClasses} flex flex-col hover:border-[#3f3f46] transition-colors`}>
                      <div className="p-4 bg-[#27272a] border-b border-[#3f3f46] flex justify-between items-center">
                        <span className="font-semibold text-[#a1a1aa] text-sm">Variation {idx + 1}</span>
                        <Linkedin className="w-4 h-4 text-[#0077B5]" />
                      </div>
                      <div className="p-5 flex-1 space-y-4">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                              <p className="text-[10px] text-[#71717a] uppercase tracking-wide">Primary Text</p>
                              <CopyButton text={variation.primary_text} />
                          </div>
                          <p className="text-sm text-[#ededed] leading-relaxed whitespace-pre-wrap">{variation.primary_text}</p>
                        </div>
                        <div className="bg-[#121212] p-3 rounded border border-[#27272a]">
                           <div className="flex justify-between items-start gap-2">
                              <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-[#ededed] text-sm mb-1">{variation.short_headline}</p>
                                  {variation.long_headline && <p className="text-[#a1a1aa] text-xs">{variation.long_headline}</p>}
                              </div>
                              <CopyButton text={combinedHeadlineText} />
                           </div>
                        </div>
                        <div className="pt-2">
                          <button className="w-full py-2 bg-[#121212] border border-[#3f3f46] text-[#ededed] font-medium rounded hover:bg-[#27272a] transition-colors text-sm">
                            {variation.cta}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'email':
        if (!data.email_campaign) return null;
        return (
          <div className="space-y-8 animate-fadeIn">
            <div className={`${cardClasses} p-6 border-l-4 border-l-[#3ECF8E]`}>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Send className="w-5 h-5 text-[#3ECF8E]" /> Outreach Strategy & Targeting
              </h3>
              <p className="text-sm text-[#d4d4d8] leading-relaxed italic">{data.email_campaign.targeting_notes}</p>
            </div>

            <div className="space-y-6">
              <h3 className={headerTextClasses}>Cold Email Variations</h3>
              <div className="grid grid-cols-1 gap-6">
                {data.email_campaign.variations.map((v: EmailVariation, idx: number) => (
                  <div key={idx} className={`${cardClasses} flex flex-col hover:border-[#3f3f46] transition-colors`}>
                    <div className="p-4 bg-[#27272a] border-b border-[#3f3f46] flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#a1a1aa] text-sm">Variation {idx + 1}</span>
                        <span className="text-[10px] bg-[#3ECF8E]/10 text-[#3ECF8E] px-2 py-0.5 rounded border border-[#3ECF8E]/20 uppercase font-bold">{v.angle}</span>
                      </div>
                      <Mail className="w-4 h-4 text-[#3ECF8E]" />
                    </div>
                    <div className="p-6 space-y-4 bg-[#121212]">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <p className="text-[10px] text-[#71717a] uppercase tracking-wide">Subject Line</p>
                          <CopyButton text={v.subject_line} />
                        </div>
                        <p className="text-md font-bold text-white">{v.subject_line}</p>
                      </div>
                      <div className="border-t border-[#27272a] pt-4">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-[10px] text-[#71717a] uppercase tracking-wide">Email Body</p>
                          <CopyButton text={v.body_text} />
                        </div>
                        <div className="text-sm text-[#d4d4d8] leading-relaxed whitespace-pre-wrap font-mono p-4 bg-[#0f0f0f] rounded border border-[#27272a]">
                          {v.body_text}
                        </div>
                      </div>
                      <div className="pt-2 flex items-center gap-4">
                        <div className="flex-1">
                           <p className="text-[10px] text-[#71717a] uppercase mb-1">Low-Friction CTA</p>
                           <p className="text-sm text-[#3ECF8E] font-bold">{v.cta}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'creative':
         return (
          <div className="space-y-6 animate-fadeIn">
            {/* Brand Colors */}
            <div className={`${cardClasses} p-6 border-l-4 border-l-[#3ECF8E]`}>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                 <Palette className="w-5 h-5 text-[#3ECF8E]" /> Brand Identity Suggestion
              </h3>
              <div className="flex flex-col md:flex-row gap-8 items-start">
                 <div className="flex gap-6">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-16 h-16 rounded-full shadow-lg border-2 border-[#27272a]" style={{ backgroundColor: data.creative_angles.brand_colors.main }}></div>
                      <span className="text-xs font-mono text-[#a1a1aa]">{data.creative_angles.brand_colors.main}</span>
                      <span className="text-xs font-bold text-white uppercase">Main</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-16 h-16 rounded-full shadow-lg border-2 border-[#27272a]" style={{ backgroundColor: data.creative_angles.brand_colors.accent }}></div>
                      <span className="text-xs font-mono text-[#a1a1aa]">{data.creative_angles.brand_colors.accent}</span>
                      <span className="text-xs font-bold text-white uppercase">Accent</span>
                    </div>
                 </div>
                 <div className="flex-1">
                   <h4 className="text-xs font-bold text-[#71717a] uppercase mb-2">Psychology & Reasoning</h4>
                   <p className="text-[#d4d4d8] leading-relaxed text-sm">{data.creative_angles.brand_colors.reasoning}</p>
                 </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`${cardClasses} p-6 border-orange-900/30`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-orange-900/20 rounded-md">
                    <TrendingUp className="w-5 h-5 text-orange-500" />
                  </div>
                  <h4 className="font-bold text-white">Pain-Point Angle</h4>
                </div>
                <p className="text-[#d4d4d8] leading-relaxed italic">"{data.creative_angles.pain_point}"</p>
              </div>

              <div className={`${cardClasses} p-6 border-green-900/30`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-[#3ECF8E]/20 rounded-md">
                    <Lightbulb className="w-5 h-5 text-[#3ECF8E]" />
                  </div>
                  <h4 className="font-bold text-white">Benefit-Driven Angle</h4>
                </div>
                <p className="text-[#d4d4d8] leading-relaxed italic">"{data.creative_angles.benefit_driven}"</p>
              </div>

              <div className={`${cardClasses} p-6 border-blue-900/30`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-900/20 rounded-md">
                    <BarChart2 className="w-5 h-5 text-blue-500" />
                  </div>
                  <h4 className="font-bold text-white">ROI-Driven Angle</h4>
                </div>
                <p className="text-[#d4d4d8] leading-relaxed italic">"{data.creative_angles.roi_driven}"</p>
              </div>

              <div className={`${cardClasses} p-6 border-purple-900/30`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-900/20 rounded-md">
                    <CheckCircle className="w-5 h-5 text-purple-500" />
                  </div>
                  <h4 className="font-bold text-white">Authority Angle</h4>
                </div>
                <p className="text-[#d4d4d8] leading-relaxed italic">"{data.creative_angles.authority}"</p>
              </div>
            </div>
          </div>
         );

      case 'optimization':
        return (
          <div className="animate-fadeIn grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className={`${cardClasses} lg:col-span-1 p-6 flex flex-col items-center`}>
              <h3 className="font-bold text-white mb-4 self-start">Budget Allocation</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={budgetData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {budgetData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1c1c1c', borderColor: '#3f3f46', color: '#fff' }} 
                      itemStyle={{ color: '#fff' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <p className="text-sm text-center text-[#a1a1aa] mt-4 px-4">{data.optimization.budget_split.reasoning}</p>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className={`${cardClasses} p-6`}>
                <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#3ECF8E]" /> A/B Testing Recommendation
                </h3>
                <p className="text-[#d4d4d8] leading-relaxed">{data.optimization.ab_test_recommendation}</p>
              </div>
              
              <div className={`${cardClasses} p-6`}>
                <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#3ECF8E]" /> Retargeting Strategy
                </h3>
                <p className="text-[#d4d4d8] leading-relaxed">{data.optimization.retargeting_strategy}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white">
           {data.google_ads || data.linkedin_ads || data.email_campaign ? "Campaign Generated" : "Draft Project"}
        </h2>
        <div className="flex gap-3">
            <button
                onClick={onBack}
                className="flex items-center gap-2 px-4 py-2 text-sm text-[#71717a] hover:text-white transition-colors"
            >
                <ArrowLeft className="w-4 h-4" /> Back
            </button>
          <button 
            onClick={handleDownloadCsv}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#3ECF8E]/80 border border-[#3ECF8E] rounded-md hover:bg-[#3ECF8E] hover:shadow-lg hover:shadow-[#3ECF8E]/20 transition-all"
          >
            <Download className="w-4 h-4" />
            Export to CSV
          </button>
          <button 
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 text-sm text-[#ededed] bg-[#1c1c1c] border border-[#27272a] rounded-md hover:border-[#3f3f46] hover:bg-[#27272a] transition-all"
          >
            <Edit className="w-4 h-4" />
            Edit Inputs
          </button>
        </div>
      </div>

      <div className="bg-[#121212] border border-[#27272a] rounded-xl overflow-hidden min-h-[600px] flex flex-col shadow-2xl">
        <div className="border-b border-[#27272a] bg-[#1c1c1c] overflow-x-auto">
           <nav className="flex px-6 space-x-8" aria-label="Tabs">
              {tabs.filter(t => t.visible).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`
                    flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors
                    ${activeTab === id 
                      ? 'border-[#3ECF8E] text-[#3ECF8E]' 
                      : 'border-transparent text-[#a1a1aa] hover:text-[#ededed] hover:border-[#3f3f46]'}
                  `}
                >
                  <Icon className={`w-4 h-4 ${activeTab === id ? 'text-[#3ECF8E]' : 'text-[#71717a]'}`} />
                  {label}
                </button>
              ))}
           </nav>
        </div>

        <div className="p-8 bg-[#121212] flex-1">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};