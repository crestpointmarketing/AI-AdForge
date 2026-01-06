import React, { useState, useEffect } from 'react';
import { InputForm } from './components/InputForm';
import { CampaignDisplay } from './components/CampaignDisplay';
import { ProjectDashboard } from './components/ProjectDashboard';
import { UserInputs, GeneratedCampaign, Project } from './types';
import { generateCampaign } from './services/geminiService';
import { Megaphone } from 'lucide-react';

const initialInputs: UserInputs = {
  projectName: '',
  businessName: '',
  websiteUrl: '',
  industry: '',
  targetMarket: 'B2B',
  locations: '',
  goal: '',
  offer: '',
  audience: [],
  budgetAmount: '',
  budgetPeriod: 'Month',
  funnelStage: 'Awareness',
  tone: 'Professional',
  files: [],
  platforms: ['Google Ads', 'LinkedIn Ads'], // Default to both
};

type ViewState = 'dashboard' | 'editor' | 'results';

const App: React.FC = () => {
  // Application State
  const [view, setView] = useState<ViewState>('dashboard');
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  
  // Editor State
  const [inputs, setInputs] = useState<UserInputs>(initialInputs);
  const [result, setResult] = useState<GeneratedCampaign | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load projects from local storage on mount
  useEffect(() => {
    const savedProjects = localStorage.getItem('adforge_projects');
    if (savedProjects) {
      try {
        setProjects(JSON.parse(savedProjects));
      } catch (e) {
        console.error("Failed to parse projects from local storage", e);
      }
    }
  }, []);

  // Save projects to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('adforge_projects', JSON.stringify(projects));
  }, [projects]);

  const handleCreateNewProject = () => {
    setInputs(initialInputs);
    setResult(null);
    setCurrentProjectId(null);
    setError(null);
    setView('editor');
  };

  const handleSelectProject = (project: Project) => {
    // Merge initialInputs to ensure new fields (like projectName, platforms) are present for old projects
    setInputs({ 
      ...initialInputs, 
      ...project.inputs,
      // Handle legacy projects that might not have platforms array
      platforms: project.inputs.platforms && project.inputs.platforms.length > 0 
        ? project.inputs.platforms 
        : ['Google Ads', 'LinkedIn Ads']
    });
    setResult(project.result);
    setCurrentProjectId(project.id);
    setError(null);
    setView(project.result ? 'results' : 'editor');
  };

  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this project?')) {
      const updatedProjects = projects.filter(p => p.id !== id);
      setProjects(updatedProjects);
      // If deleting current project, go back to dashboard
      if (currentProjectId === id) {
        setView('dashboard');
        setCurrentProjectId(null);
      }
    }
  };

  const saveProjectState = (newResult: GeneratedCampaign | null) => {
    const timestamp = Date.now();
    
    // Determine the display name for the project
    const displayName = inputs.projectName?.trim() || inputs.businessName?.trim() || "Untitled Project";

    const newProject: Project = {
      id: currentProjectId || crypto.randomUUID(),
      name: displayName,
      createdAt: currentProjectId ? (projects.find(p => p.id === currentProjectId)?.createdAt || timestamp) : timestamp,
      lastModified: timestamp,
      inputs: inputs,
      result: newResult
    };

    setProjects(prev => {
      const exists = prev.find(p => p.id === newProject.id);
      if (exists) {
        return prev.map(p => p.id === newProject.id ? newProject : p);
      } else {
        return [newProject, ...prev];
      }
    });

    setCurrentProjectId(newProject.id);
    return newProject;
  };

  const handleSaveDraft = () => {
    if (!inputs.projectName?.trim() && !inputs.businessName?.trim()) {
      setError("Please enter a Project Name or Business Name to save a draft.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    saveProjectState(result);
    setView('dashboard');
  };

  const handleSubmit = async () => {
    // Detailed validation
    const missingFields = [];
    if (!inputs.businessName.trim()) missingFields.push("Business Name");
    if (!inputs.industry) missingFields.push("Industry");
    if (!inputs.offer.trim()) missingFields.push("Product/Service Description");
    if (inputs.platforms.length === 0) missingFields.push("At least one Ad Platform");

    if (missingFields.length > 0) {
      setError(`Please fill in the required fields: ${missingFields.join(', ')}.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const campaignData = await generateCampaign(inputs);
      setResult(campaignData);
      
      // Auto-save project on successful generation
      saveProjectState(campaignData);
      
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to generate campaign. Please check your API key and try again.";
      setError(errorMessage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditInputs = () => {
    setView('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#121212] text-[#ededed] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-[#1c1c1c] border-b border-[#27272a] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setView('dashboard')}
          >
            <div className="bg-[#3ECF8E]/10 p-1.5 rounded-lg border border-[#3ECF8E]/20">
              <Megaphone className="w-5 h-5 text-[#3ECF8E]" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">CrestPoint AI <span className="text-[#3ECF8E]">AdForge</span></h1>
          </div>
          <div className="text-sm text-[#a1a1aa] font-medium hidden sm:block">
            Performance Marketing Generator
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="max-w-4xl mx-auto mb-6 bg-red-900/20 border border-red-800 text-red-200 px-4 py-3 rounded relative animate-fadeIn" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {view === 'dashboard' && (
           <ProjectDashboard 
             projects={projects}
             onCreateNew={handleCreateNewProject}
             onSelectProject={handleSelectProject}
             onDeleteProject={handleDeleteProject}
           />
        )}

        {view === 'editor' && (
          <div className="animate-fadeIn">
            <InputForm 
              inputs={inputs} 
              setInputs={setInputs} 
              onSubmit={handleSubmit}
              onSaveDraft={handleSaveDraft}
              onBack={handleBackToDashboard} 
              isLoading={loading}
            />
          </div>
        )}

        {view === 'results' && result && (
          <CampaignDisplay 
             data={result} 
             onReset={handleEditInputs} 
             onBack={handleBackToDashboard}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#1c1c1c] border-t border-[#27272a] py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-[#52525b] text-sm">
          <p>&copy; {new Date().getFullYear()} CrestPoint AI AdForge. Powered by Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;