import React from 'react';
import { Project } from '../types';
import { Plus, Trash2, Calendar, Edit3, ArrowRight, FolderOpen, AlertCircle } from 'lucide-react';

interface ProjectDashboardProps {
  projects: Project[];
  onCreateNew: () => void;
  onSelectProject: (project: Project) => void;
  onDeleteProject: (id: string, e: React.MouseEvent) => void;
}

export const ProjectDashboard: React.FC<ProjectDashboardProps> = ({ 
  projects, 
  onCreateNew, 
  onSelectProject, 
  onDeleteProject 
}) => {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="animate-fadeIn max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">My Projects</h2>
          <p className="text-[#a1a1aa]">Manage your advertising campaigns and drafts.</p>
        </div>
        <button
          onClick={onCreateNew}
          className="flex items-center gap-2 px-5 py-3 bg-[#3ECF8E] hover:bg-[#34b27b] text-[#121212] font-bold rounded-md transition-all shadow-lg hover:shadow-[#3ECF8E]/20"
        >
          <Plus className="w-5 h-5" />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-[#1c1c1c] border border-[#27272a] rounded-xl p-16 text-center flex flex-col items-center">
          <div className="bg-[#27272a] p-4 rounded-full mb-6">
            <FolderOpen className="w-10 h-10 text-[#52525b]" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No projects yet</h3>
          <p className="text-[#a1a1aa] max-w-md mx-auto mb-8">
            Create your first project to start generating high-performance ad campaigns for Google and LinkedIn.
          </p>
          <button
            onClick={onCreateNew}
            className="text-[#3ECF8E] font-medium hover:underline flex items-center gap-1"
          >
            Start a new campaign <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div 
              key={project.id}
              onClick={() => onSelectProject(project)}
              className="bg-[#1c1c1c] border border-[#27272a] rounded-xl overflow-hidden hover:border-[#3ECF8E]/50 transition-all cursor-pointer group flex flex-col h-full"
            >
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-[#27272a] p-2 rounded-lg group-hover:bg-[#3ECF8E]/10 transition-colors">
                    {project.result ? (
                      <FolderOpen className="w-5 h-5 text-[#3ECF8E]" />
                    ) : (
                      <Edit3 className="w-5 h-5 text-orange-400" />
                    )}
                  </div>
                  <button
                    onClick={(e) => onDeleteProject(project.id, e)}
                    className="text-[#52525b] hover:text-red-400 p-1.5 hover:bg-red-900/10 rounded-md transition-colors"
                    title="Delete Project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-lg font-bold text-white mb-1 truncate">
                  {project.name || "Untitled Project"}
                </h3>
                <p className="text-sm text-[#a1a1aa] mb-4">
                  {project.inputs.industry || "No industry selected"}
                </p>

                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                    project.result 
                      ? "bg-[#3ECF8E]/10 text-[#3ECF8E] border-[#3ECF8E]/20" 
                      : "bg-orange-900/10 text-orange-400 border-orange-900/20"
                  }`}>
                    {project.result ? "Generated" : "Draft"}
                  </span>
                  <span className="text-[10px] bg-[#27272a] text-[#71717a] px-2 py-0.5 rounded-full border border-[#3f3f46]">
                    {project.inputs.targetMarket}
                  </span>
                </div>
              </div>

              <div className="bg-[#18181b] px-6 py-3 border-t border-[#27272a] flex justify-between items-center text-xs text-[#52525b]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3 h-3" />
                  {formatDate(project.lastModified)}
                </div>
                <div className="flex items-center gap-1 group-hover:text-[#3ECF8E] transition-colors">
                  {project.result ? "View Results" : "Continue Editing"}
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};