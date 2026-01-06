import React, { useRef, useState } from 'react';
import { UserInputs, UploadedFile } from '../types';
import { Briefcase, Globe, MapPin, Target, DollarSign, Users, Activity, Paperclip, X, FileText, Image as ImageIcon, ChevronDown, Check, Save, ArrowLeft, Layout, CheckSquare, Square } from 'lucide-react';

interface InputFormProps {
  inputs: UserInputs;
  setInputs: React.Dispatch<React.SetStateAction<UserInputs>>;
  onSubmit: () => void;
  onSaveDraft: () => void;
  onBack: () => void;
  isLoading: boolean;
}

const INDUSTRIES = [
  "SaaS / Technology",
  "E-commerce / Retail",
  "Professional Services",
  "Healthcare / Medical",
  "Real Estate / Property",
  "Finance / Fintech",
  "Education / EdTech",
  "Manufacturing / Industrial",
  "Legal Services",
  "Marketing / Advertising",
  "Travel / Hospitality",
  "Construction / Engineering",
  "Automotive",
  "Non-profit / NGO",
  "Artificial Intelligence",
  "Cybersecurity",
  "Logistics / Supply Chain",
  "Other"
];

const ICP_OPTIONS = [
  "Startups",
  "Enterprise Companies",
  "Small Business Owners (SMB)",
  "Marketing Agencies",
  "eCommerce Brands",
  "B2B SaaS Companies",
  "Developers / Engineers",
  "CTOs & Tech Leaders",
  "Sales & Revenue Leaders",
  "HR & People Ops",
  "Real Estate Professionals",
  "Healthcare Practitioners",
  "Educational Institutions",
  "Non-Profit Organizations",
  "Freelancers / Solopreneurs",
  "Investors / VCs",
  "Legal Professionals",
  "Consultants",
  "Government Agencies",
  "Manufacturers"
];

const CAMPAIGN_GOALS = [
  "Lead Generation",
  "Sales / Conversions",
  "Website Traffic",
  "Brand Awareness",
  "App Promotion",
  "Product Launch",
  "Event Registration",
  "Local Store Visits",
  "Other"
];

const BUDGET_PERIODS = [
  "Month",
  "Day",
  "Event"
];

const BRAND_TONES = [
  "Professional",
  "Friendly / Casual",
  "Authoritative / Expert",
  "Urgent / Action-Oriented",
  "Empathetic / Supportive",
  "Witty / Humorous",
  "Luxury / Exclusive",
  "Minimalist / Clean",
  "Educational / Informative",
  "Developer-centric / Technical",
  "Bold / Disruptive"
];

const AVAILABLE_PLATFORMS = ["Google Ads", "LinkedIn Ads", "Email Campaign"];

export const InputForm: React.FC<InputFormProps> = ({ inputs, setInputs, onSubmit, onSaveDraft, onBack, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isIcpOpen, setIsIcpOpen] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: UploadedFile[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        
        // Basic check for supported types
        if (!file.type.match('image.*') && !file.type.match('application/pdf')) {
          // You could optionally allow text/* or handle warnings here
        }

        try {
          const base64Data = await fileToBase64(file);
          // Strip the data: content type prefix
          const base64Content = base64Data.split(',')[1];
          
          newFiles.push({
            name: file.name,
            mimeType: file.type,
            data: base64Content
          });
        } catch (err) {
          console.error("Error reading file", err);
        }
      }
      setInputs(prev => ({ ...prev, files: [...(prev.files || []), ...newFiles] }));
      
      // Reset input value to allow selecting the same file again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeFile = (index: number) => {
    setInputs(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
  };

  const toggleIcp = (icp: string) => {
    setInputs(prev => {
      const current = prev.audience;
      const exists = current.includes(icp);
      if (exists) {
        return { ...prev, audience: current.filter(i => i !== icp) };
      } else {
        return { ...prev, audience: [...current, icp] };
      }
    });
  };

  const togglePlatform = (platform: string) => {
    setInputs(prev => {
      const current = prev.platforms || [];
      const exists = current.includes(platform);
      if (exists) {
        return { ...prev, platforms: current.filter(p => p !== platform) };
      } else {
        return { ...prev, platforms: [...current, platform] };
      }
    });
  };

  const inputClasses = "w-full px-4 py-2.5 rounded-md bg-[#0f0f0f] border border-[#3f3f46] text-white focus:ring-1 focus:ring-[#3ECF8E] focus:border-[#3ECF8E] outline-none transition-all placeholder-[#52525b]";
  const labelClasses = "block text-sm font-medium text-[#a1a1aa] mb-1.5";
  const sectionHeaderClasses = "text-lg font-semibold text-white mb-4 flex items-center gap-2";

  return (
    <div className="max-w-4xl mx-auto bg-[#1c1c1c] rounded-xl shadow-2xl border border-[#27272a] overflow-hidden">
      <div className="border-b border-[#27272a] px-8 py-6 bg-[#18181b] flex justify-between items-center">
        <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#3ECF8E]" />
            Campaign Configuration
            </h2>
            <p className="text-[#a1a1aa] text-sm mt-1">Enter your campaign details.</p>
        </div>
        <button 
            onClick={onBack}
            className="text-sm text-[#71717a] hover:text-white flex items-center gap-1 transition-colors"
        >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
      
      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Project Name - New Field */}
        <div className="col-span-1 md:col-span-2">
            <label className={labelClasses}>Project Name <span className="text-[#52525b] font-normal ml-1">(Optional)</span></label>
            <input
            type="text"
            name="projectName"
            value={inputs.projectName || ''}
            onChange={handleChange}
            className={inputClasses}
            placeholder="e.g. Q4 SaaS Launch Campaign"
            />
        </div>

        {/* Platform Selection */}
        <div className="col-span-1 md:col-span-2">
          <label className={labelClasses}>Select Ad Platforms</label>
          <div className="flex flex-wrap gap-4">
            {AVAILABLE_PLATFORMS.map(platform => {
              const isSelected = inputs.platforms.includes(platform);
              return (
                <div 
                  key={platform}
                  onClick={() => togglePlatform(platform)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-md border cursor-pointer transition-all w-full sm:w-auto ${isSelected ? 'bg-[#3ECF8E]/10 border-[#3ECF8E] text-white' : 'bg-[#0f0f0f] border-[#3f3f46] text-[#a1a1aa] hover:border-[#71717a]'}`}
                >
                  {isSelected ? <CheckSquare className="w-5 h-5 text-[#3ECF8E]" /> : <Square className="w-5 h-5" />}
                  <span className="font-medium">{platform}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Business Info */}
        <div className="col-span-1 md:col-span-2 border-t border-[#27272a] pt-8">
          <h3 className={sectionHeaderClasses}>
            <Briefcase className="w-4 h-4 text-[#3ECF8E]" /> Business Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>Business Name</label>
              <input
                type="text"
                name="businessName"
                value={inputs.businessName}
                onChange={handleChange}
                className={inputClasses}
                placeholder="e.g. Supabase"
              />
            </div>
            <div>
              <label className={labelClasses}>Website URL</label>
              <div className="relative">
                <Globe className="absolute left-3 top-3 w-4 h-4 text-[#52525b]" />
                <input
                  type="text"
                  name="websiteUrl"
                  value={inputs.websiteUrl}
                  onChange={handleChange}
                  className={`${inputClasses} pl-10`}
                  placeholder="e.g. supabase.com"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Market Info */}
        <div className="col-span-1 md:col-span-2 border-t border-[#27272a] pt-8">
          <h3 className={sectionHeaderClasses}>
            <Target className="w-4 h-4 text-[#3ECF8E]" /> Market & Audience
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClasses}>Industry</label>
              <div className="relative">
                <select
                  name="industry"
                  value={inputs.industry}
                  onChange={handleChange}
                  className={`${inputClasses} appearance-none cursor-pointer`}
                >
                  <option value="" disabled>Select an industry</option>
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind} className="bg-[#1c1c1c] text-white">
                      {ind}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#a1a1aa]">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>
            <div>
              <label className={labelClasses}>Target Market</label>
              <div className="relative">
                 <select
                  name="targetMarket"
                  value={inputs.targetMarket}
                  onChange={handleChange}
                  className={`${inputClasses} appearance-none cursor-pointer`}
                >
                  <option value="B2B">B2B</option>
                  <option value="B2C">B2C</option>
                  <option value="Both">Both</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#a1a1aa]">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className={labelClasses}>Target Locations</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-[#52525b]" />
                <input
                  type="text"
                  name="locations"
                  value={inputs.locations}
                  onChange={handleChange}
                  className={`${inputClasses} pl-10`}
                  placeholder="e.g. Global, North America, Europe"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Offer Details */}
        <div className="col-span-1 md:col-span-2 border-t border-[#27272a] pt-8">
          <h3 className={sectionHeaderClasses}>
            <Users className="w-4 h-4 text-[#3ECF8E]" /> Offer & Strategy
          </h3>
          <div className="space-y-5">
             <div>
              <label className={labelClasses}>Product / Service Description</label>
              <textarea
                name="offer"
                value={inputs.offer}
                onChange={handleChange}
                rows={3}
                className={`${inputClasses} resize-none`}
                placeholder="Describe what you are selling and its unique value proposition..."
              />
            </div>

            {/* File Upload Section */}
            <div>
              <label className={labelClasses}>Supplement Documents (Optional)</label>
              <div 
                className="border border-dashed border-[#3f3f46] bg-[#0f0f0f] rounded-md p-6 flex flex-col items-center justify-center cursor-pointer hover:border-[#3ECF8E] hover:bg-[#3ECF8E]/5 transition-all group"
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  multiple 
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                />
                <Paperclip className="w-8 h-8 text-[#52525b] mb-2 group-hover:text-[#3ECF8E] transition-colors" />
                <p className="text-sm text-[#d4d4d8] font-medium">Click to upload supplemental materials</p>
                <p className="text-xs text-[#71717a] mt-1">Images & PDFs supported (Convert Word to PDF)</p>
              </div>
              
              {/* File List */}
              {inputs.files.length > 0 && (
                <div className="mt-3 space-y-2">
                  {inputs.files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-[#27272a] rounded border border-[#3f3f46]">
                      <div className="flex items-center gap-2 overflow-hidden">
                        {file.mimeType.includes('image') ? (
                          <ImageIcon className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-orange-400 flex-shrink-0" />
                        )}
                        <span className="text-sm text-[#e4e4e7] truncate">{file.name}</span>
                      </div>
                      <button 
                        onClick={() => removeFile(index)}
                        className="p-1 hover:bg-[#3f3f46] rounded-full text-[#71717a] hover:text-red-400 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ideal Customer Profile (Multi-Select) */}
            <div>
              <label className={labelClasses}>Ideal Customer Profile (ICP)</label>
              <div className="relative">
                <div 
                  className={`min-h-[42px] px-4 py-2.5 rounded-md bg-[#0f0f0f] border ${isIcpOpen ? 'border-[#3ECF8E] ring-1 ring-[#3ECF8E]' : 'border-[#3f3f46]'} text-white flex flex-wrap gap-2 cursor-pointer transition-all`}
                  onClick={() => setIsIcpOpen(!isIcpOpen)}
                >
                  {inputs.audience.length === 0 && <span className="text-[#52525b] select-none">Select target profiles...</span>}
                  {inputs.audience.map(icp => (
                    <span key={icp} className="bg-[#3ECF8E]/20 text-[#3ECF8E] text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
                      {icp} <X size={12} className="hover:text-white transition-colors" onClick={(e) => { e.stopPropagation(); toggleIcp(icp); }} />
                    </span>
                  ))}
                  <div className="flex-grow flex justify-end items-center">
                    <ChevronDown className="w-4 h-4 text-[#71717a]" />
                  </div>
                </div>

                {/* Dropdown Menu */}
                {isIcpOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsIcpOpen(false)} />
                    <div className="absolute z-20 mt-1 w-full bg-[#1c1c1c] border border-[#3f3f46] rounded-md shadow-xl max-h-60 overflow-y-auto">
                      {ICP_OPTIONS.map(opt => {
                        const isSelected = inputs.audience.includes(opt);
                        return (
                          <div 
                            key={opt} 
                            className={`px-4 py-2 text-sm cursor-pointer hover:bg-[#27272a] transition-colors flex items-center justify-between ${isSelected ? 'text-[#3ECF8E] bg-[#3ECF8E]/5' : 'text-[#ededed]'}`}
                            onClick={() => toggleIcp(opt)}
                          >
                            <span>{opt}</span>
                            {isSelected && <Check size={14} />}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
               <div>
                <label className={labelClasses}>Campaign Goal</label>
                <div className="relative">
                  <select
                    name="goal"
                    value={inputs.goal}
                    onChange={handleChange}
                    className={`${inputClasses} appearance-none cursor-pointer`}
                  >
                    <option value="" disabled>Select a goal</option>
                    {CAMPAIGN_GOALS.map((g) => (
                      <option key={g} value={g} className="bg-[#1c1c1c] text-white">
                        {g}
                      </option>
                    ))}
                  </select>
                   <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#a1a1aa]">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
              <div>
                <label className={labelClasses}>Budget</label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-[#52525b]" />
                    <input
                      type="text"
                      name="budgetAmount"
                      value={inputs.budgetAmount}
                      onChange={handleChange}
                      className={`${inputClasses} pl-10`}
                      placeholder="e.g. 5000"
                    />
                  </div>
                  <div className="relative w-36">
                     <select
                      name="budgetPeriod"
                      value={inputs.budgetPeriod}
                      onChange={handleChange}
                      className={`${inputClasses} appearance-none cursor-pointer`}
                    >
                      {BUDGET_PERIODS.map(period => (
                         <option key={period} value={period}>Per {period}</option>
                      ))}
                    </select>
                     <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#a1a1aa]">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
               <div>
                  <label className={labelClasses}>Funnel Stage</label>
                   <div className="relative">
                      <select
                        name="funnelStage"
                        value={inputs.funnelStage}
                        onChange={handleChange}
                        className={`${inputClasses} appearance-none cursor-pointer`}
                      >
                        <option value="Awareness">Awareness (Top)</option>
                        <option value="Consideration">Consideration (Middle)</option>
                        <option value="Conversion">Conversion (Bottom)</option>
                      </select>
                       <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#a1a1aa]">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                   </div>
               </div>
               <div>
                  <label className={labelClasses}>Brand Tone</label>
                  <div className="relative">
                     <select
                        name="tone"
                        value={inputs.tone}
                        onChange={handleChange}
                        className={`${inputClasses} appearance-none cursor-pointer`}
                      >
                        {BRAND_TONES.map(t => (
                          <option key={t} value={t} className="bg-[#1c1c1c] text-white">
                            {t}
                          </option>
                        ))}
                      </select>
                       <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#a1a1aa]">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-2 pt-6 flex gap-4">
          <button
            type="button"
            onClick={onSaveDraft}
            className="flex-1 py-3.5 rounded-md font-bold text-sm text-[#ededed] bg-[#27272a] border border-[#3f3f46] hover:bg-[#3f3f46] transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Draft
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onSubmit();
            }}
            disabled={isLoading}
            className={`flex-[2] py-3.5 rounded-md font-bold text-sm text-[#121212] transition-all transform ${
              isLoading ? 'bg-[#3ECF8E]/50 cursor-not-allowed' : 'bg-[#3ECF8E] hover:bg-[#34b27b] hover:shadow-lg hover:shadow-[#3ECF8E]/20'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                 <svg className="animate-spin h-5 w-5 text-[#121212]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating Strategy...
              </span>
            ) : (
              'Generate Campaign Assets'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};