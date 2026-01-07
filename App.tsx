import React, { useState, useEffect } from 'react';
import { isConfigured, supabase } from './lib/supabase';
import { ConfigForm } from './components/ConfigForm';
import { AuthForm } from './components/AuthForm';
import { InputForm } from './components/InputForm';
import { CampaignDisplay } from './components/CampaignDisplay';
import { ProjectDashboard } from './components/ProjectDashboard';
import { UserInputs, GeneratedCampaign, Project } from './types';
import { fetchProjects, saveProjectToDb, deleteProjectFromDb } from './services/dbService';
import { Megaphone, Loader2, LogOut } from 'lucide-react';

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
  platforms: ['Google Ads', 'LinkedIn Ads'],
};

type ViewState = 'dashboard' | 'editor' | 'results';

const App: React.FC = () => {
  const [configured] = useState(isConfigured());
  const [session, setSession] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Application State
  const [view, setView] = useState<ViewState>('dashboard');
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Editor State
  const [inputs, setInputs] = useState<UserInputs>(initialInputs);
  const [result, setResult] = useState<GeneratedCampaign | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize App & User Session
  useEffect(() => {
    if (configured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setAuthLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

      return () => subscription.unsubscribe();
    } else {
      setAuthLoading(false);
    }
  }, [configured]);

  // Load projects from DB when session is available
  useEffect(() => {
    if (session?.user?.id) {
      loadProjects(session.user.id);
    } else {
      setProjects([]);
    }
  }, [session]);

  const loadProjects = async (userId: string) => {
    if (!userId) return;
    setIsSyncing(true);
    try {
      const dbProjects = await fetchProjects(userId);
      setProjects(dbProjects);
    } catch (err: any) {
      console.error("Failed to fetch projects:", err);
      const errorMessage = err.message || "An unknown error occurred.";
      setError(`Could not load projects. Reason: ${errorMessage}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateNewProject = () => {
    setInputs(initialInputs);
    setResult(null);
    setCurrentProjectId(null);
    setError(null);
    setView('editor');
  };

  const handleSelectProject = (project: Project) => {
    setInputs({ 
      ...initialInputs, 
      ...project.inputs 
    });
    setResult(project.result);
    setCurrentProjectId(project.id);
    setError(null);
    setView(project.result ? 'results' : 'editor');
  };

  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await deleteProjectFromDb(id);
        setProjects(prev => prev.filter(p => p.id !== id));
        if (currentProjectId === id) {
          setView('dashboard');
          setCurrentProjectId(null);
        }
      } catch (err) {
        console.error("Delete error", err);
        alert("Failed to delete project.");
      }
    }
  };

  const saveStateToProject = async (newResult: GeneratedCampaign | null) => {
    const userId = session?.user?.id;
    if (!userId) {
      setError("Authentication error. You must be logged in to save a project.");
      return;
    }

    const displayName = inputs.projectName?.trim() || inputs.businessName?.trim() || "Untitled Project";
    
    const tempId = currentProjectId || 'temp-' + Date.now();
    const timestamp = Date.now();
    
    const optimisticProject: Project = {
      id: tempId,
      name: displayName,
      createdAt: projects.find(p => p.id === currentProjectId)?.createdAt || timestamp,
      lastModified: timestamp,
      inputs: { ...inputs },
      result: newResult
    };

    setProjects(prev => {
      const exists = prev.find(p => p.id === currentProjectId);
      if (exists) {
        return prev.map(p => p.id === currentProjectId ? optimisticProject : p);
      } else {
        return [optimisticProject, ...prev];
      }
    });

    try {
      setIsSyncing(true);
      const realId = await saveProjectToDb(userId, optimisticProject);
      
      setCurrentProjectId(realId);
      setProjects(prev => prev.map(p => p.id === tempId ? { ...p, id: realId } : p));
    } catch (err: any) {
      console.error("Save failed full object:", err);
      
      let errorMessage = "Unknown error";
      if (err) {
        if (typeof err === 'string') errorMessage = err;
        else if (err.message) errorMessage = err.message;
        else if (err.details) errorMessage = err.details; // Supabase/Postgres detail
        else if (err.hint) errorMessage = `${err.message} (${err.hint})`;
        else errorMessage = JSON.stringify(err);
      }

      setError(`Failed to save changes to the database. Reason: ${errorMessage}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!inputs.businessName.trim() && !inputs.projectName.trim()) {
      setError("Please provide at least a Project Name or Business Name to save.");
      return;
    }
    await saveStateToProject(result);
    setView('dashboard');
  };

  const handleSubmit = async () => {
    const missingFields = [];
    if (!inputs.businessName.trim()) missingFields.push("Business Name");
    if (!inputs.industry) missingFields.push("Industry");
    if (!inputs.offer.trim()) missingFields.push("Product Description");
    if (inputs.platforms.length === 0) missingFields.push("Platforms");

    if (missingFields.length > 0) {
      setError(`Required: ${missingFields.join(', ')}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const { generateCampaign } = await import('./services/geminiService');
      const campaignData = await generateCampaign(inputs);
      setResult(campaignData);
      await saveStateToProject(campaignData);
      setView('results');
    } catch (err: any) {
      setError(err?.message || "Failed to generate campaign. Check your Gemini API key and Supabase permissions.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (!configured) {
    return <ConfigForm />;
  }
  
  if (authLoading) {
     return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#3ECF8E] animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <AuthForm />;
  }

  return (
    <div className="min-h-screen bg-[#121212] text-[#ededed] flex flex-col font-sans">
      <header className="bg-[#1c1c1c] border-b border-[#27272a] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setView('dashboard')}
          >
            <div className="bg-[#3ECF8E]/10 p-1.5 rounded-lg border border-[#3ECF8E]/20">
              <Megaphone className="w-5 h-5 text-[#3ECF8E]" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">CrestPoint AI <span className="text-[#3ECF8E]">Campaign</span></h1>
          </div>
          <div className="flex items-center gap-6">
             {isSyncing && (
                <div className="hidden sm:flex items-center gap-2 text-xs text-[#52525b]">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Saving...
                </div>
              )}
              <div className="flex items-center gap-3 text-sm text-[#a1a1aa]">
                <span className="hidden sm:inline">{session.user.email}</span>
                <button 
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="p-2 text-[#71717a] hover:text-white hover:bg-[#27272a] rounded-md transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                </button>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="max-w-4xl mx-auto mb-6 bg-red-900/20 border border-red-800 text-red-200 px-4 py-3 rounded animate-fadeIn break-words">
            <span className="font-bold">Error: </span> {error}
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
          <InputForm 
            inputs={inputs} 
            setInputs={setInputs} 
            onSubmit={handleSubmit}
            onSaveDraft={handleSaveDraft}
            onBack={() => setView('dashboard')} 
            isLoading={loading}
          />
        )}

        {view === 'results' && result && (
          <CampaignDisplay 
             data={result} 
             onReset={() => setView('editor')} 
             onBack={() => setView('dashboard')}
          />
        )}
      </main>

      <footer className="bg-[#1c1c1c] border-t border-[#27272a] py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-[#52525b] text-sm">
          <p>&copy; {new Date().getFullYear()} CrestPoint AI Campaign. Powered by Gemini & Supabase.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;