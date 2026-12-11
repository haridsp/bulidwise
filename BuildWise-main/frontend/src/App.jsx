import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AiChatPanel from './components/AiChatPanel';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import Header from './components/Header';
import ProjectModalDrawer from './components/ProjectModalDrawer';
import Sidebar from './components/Sidebar';
import { DashboardSkeleton } from './components/ui/AnimatedPrimitives';
import OverviewView from './components/views/OverviewView';
import { useToast } from './context/toastContextValue';
import { PROJECT_STATUSES } from './data/indianRates';
import { checkBackendHealth, sendChatMessage } from './services/chatApi';
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from './services/projectsApi';
import { buildProjectContextPayload } from './utils/chatContext';

const LazyIntroPage = lazy(() => import('./components/intro/IntroPage'));
const CostEstimationView = lazy(() => import('./components/views/CostEstimationView'));
const ResourcePlanningView = lazy(() => import('./components/views/ResourcePlanningView'));
const ScheduleView = lazy(() => import('./components/views/ScheduleView'));
const AiAssistantView = lazy(() => import('./components/views/AiAssistantView'));
const ReportsView = lazy(() => import('./components/views/ReportsView'));

function DashboardWorkspace({ onGoHome, openCreateOnMount = false }) {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  // Create / Edit / Delete modals
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(openCreateOnMount);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);

  // Backend health state for navbar indicator + AI panel
  const [backendHealth, setBackendHealth] = useState({
    checked: false,
    reachable: false,
    groq_configured: false,
    database_ready: false,
    model: null,
  });

  // Shared AI chat state across Side Drawer and AI Assistant View
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const messageIdRef = useRef(0);

  useEffect(() => {
    let active = true;
    const syncHealth = () => {
      checkBackendHealth().then((status) => {
        if (active) {
          setBackendHealth({ checked: true, ...status });
        }
      });
    };
    syncHealth();
    const interval = setInterval(syncHealth, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const loadProjects = useCallback(async () => {
    setIsLoadingProjects(true);
    setProjectsError('');
    try {
      const saved = await fetchProjects();
      setProjects(saved);
      setSelectedProjectId((prevId) => {
        if (prevId !== null && saved.some((p) => Number(p.id) === Number(prevId))) {
          return prevId;
        }
        return saved[0]?.id ?? null;
      });
    } catch (err) {
      setProjectsError(err?.message || 'Unable to load saved projects from SQLite3.');
    } finally {
      setIsLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((saved) => {
        if (!active) return;
        setProjects(saved);
        setSelectedProjectId((prevId) => {
          if (prevId !== null && saved.some((p) => Number(p.id) === Number(prevId))) {
            return prevId;
          }
          return saved[0]?.id ?? null;
        });
        setProjectsError('');
      })
      .catch((err) => {
        if (!active) return;
        setProjectsError(err?.message || 'Unable to load saved projects from SQLite3.');
      })
      .finally(() => {
        if (active) setIsLoadingProjects(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedProject =
    projects.find((project) => Number(project.id) === Number(selectedProjectId)) ||
    projects[0] ||
    null;

  const openCreateModal = () => {
    setEditingProject(null);
    setProjectDrawerOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setProjectDrawerOpen(true);
  };

  const handleSaveProject = async (formValues, editId) => {
    if (editId) {
      const updated = await updateProject(editId, formValues);
      setProjects((prev) =>
        prev.map((project) => (Number(project.id) === Number(editId) ? updated : project))
      );
      setSelectedProjectId(updated.id);
      showToast({
        title: 'Project updated',
        description: `${updated.name} saved to SQLite3.`,
        variant: 'success',
      });
      return updated;
    }

    const created = await createProject(formValues);
    const refreshed = await fetchProjects();
    setProjects(refreshed);
    setSelectedProjectId(created.id);
    showToast({
      title: 'Project created',
      description: `${created.name} added to your portfolio.`,
      variant: 'success',
    });
    return created;
  };

  const handleDeleteProject = async (projectId) => {
    const target = projects.find((p) => Number(p.id) === Number(projectId));
    await deleteProject(projectId);
    const refreshed = await fetchProjects();
    setProjects(refreshed);
    setSelectedProjectId((prevId) => {
      if (Number(prevId) === Number(projectId)) {
        return refreshed[0]?.id ?? null;
      }
      return prevId;
    });
    showToast({
      title: 'Project deleted',
      description: target ? `${target.name} removed permanently.` : 'Project deleted.',
      variant: 'info',
    });
  };

  const handleInspectProject = (projectId) => {
    setSelectedProjectId(projectId);
    setActiveTab('cost-estimation');
  };

  const handleCycleStatus = async (projectId) => {
    const target = projects.find((p) => Number(p.id) === Number(projectId));
    if (!target) return;

    const currentIndex = PROJECT_STATUSES.indexOf(target.status);
    const nextStatus = PROJECT_STATUSES[(currentIndex + 1) % PROJECT_STATUSES.length];
    const nextProgress =
      nextStatus === 'Completed' ? 100 : nextStatus === 'Planning' ? 15 : 55;

    try {
      const updated = await updateProject(projectId, {
        status: nextStatus,
        progress: nextProgress,
      });
      setProjects((prev) =>
        prev.map((p) => (Number(p.id) === Number(projectId) ? updated : p))
      );
      showToast({
        title: `Status set to ${nextStatus}`,
        description: `${target.name} (${nextProgress}% progress)`,
        variant: 'info',
      });
    } catch (err) {
      showToast({
        title: 'Status update failed',
        description: err?.message || 'Unable to update project status.',
        variant: 'error',
      });
    }
  };

  const handleUpdateProgress = async (projectId, nextProgress) => {
    const nextStatus =
      nextProgress === 100 ? 'Completed' : nextProgress <= 20 ? 'Planning' : 'Active';

    try {
      const updated = await updateProject(projectId, {
        progress: nextProgress,
        status: nextStatus,
      });
      setProjects((prev) =>
        prev.map((p) => (Number(p.id) === Number(projectId) ? updated : p))
      );
      showToast({
        title: 'Schedule progress saved',
        description: `${updated.name} updated to ${nextProgress}% (${nextStatus}).`,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Progress update failed',
        description: err?.message || 'Failed to save schedule progress.',
        variant: 'error',
      });
    }
  };

  const handleSendChat = async (overrideText) => {
    const text = (typeof overrideText === 'string' ? overrideText : chatInput).trim();
    if (!text || isChatLoading) return;

    const historyPayload = chatMessages.slice(-30).map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    messageIdRef.current += 1;
    const userMsg = {
      id: `user-${messageIdRef.current}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (typeof overrideText !== 'string') {
      setChatInput('');
    }
    setChatError('');
    setIsChatLoading(true);

    try {
      const result = await sendChatMessage({
        message: text,
        history: historyPayload,
        projectContext: buildProjectContextPayload(selectedProject),
      });

      messageIdRef.current += 1;
      const aiMsg = {
        id: `ai-${messageIdRef.current}`,
        role: 'assistant',
        content: result.reply,
        model: result.model,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setChatMessages((prev) => [...prev, aiMsg]);
      setBackendHealth((prev) => ({
        ...prev,
        checked: true,
        reachable: true,
        groq_configured: true,
        model: result.model || prev.model,
      }));
    } catch (err) {
      const friendlyMsg = err?.message || 'Failed to get a response from BuildWise AI.';
      setChatError(friendlyMsg);
      showToast({
        title: 'AI Assistant Error',
        description: friendlyMsg,
        variant: 'error',
      });
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleClearChat = () => {
    setChatMessages([]);
    setChatError('');
    setChatInput('');
  };

  const chatProps = {
    messages: chatMessages,
    inputValue: chatInput,
    onInputChange: setChatInput,
    onSend: handleSendChat,
    onClearChat: handleClearChat,
    isLoading: isChatLoading,
    errorMessage: chatError,
    onDismissError: () => setChatError(''),
    backendHealth,
  };

  const renderContent = () => {
    if (isLoadingProjects && projects.length === 0) {
      return <DashboardSkeleton />;
    }

    switch (activeTab) {
      case 'overview':
        return (
          <OverviewView
            projects={projects}
            selectedProjectId={selectedProject?.id}
            onCreateProject={openCreateModal}
            onInspectProject={handleInspectProject}
            onEditProject={openEditModal}
            onCycleStatus={handleCycleStatus}
            onDeleteProject={setDeletingProject}
          />
        );
      case 'cost-estimation':
        return (
          <Suspense fallback={<DashboardSkeleton />}>
            <CostEstimationView
              projects={projects}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProjectId}
              onEditProject={openEditModal}
              onDeleteProject={setDeletingProject}
            />
          </Suspense>
        );
      case 'resource-planning':
        return (
          <Suspense fallback={<DashboardSkeleton />}>
            <ResourcePlanningView
              projects={projects}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProjectId}
            />
          </Suspense>
        );
      case 'construction-schedule':
        return (
          <Suspense fallback={<DashboardSkeleton />}>
            <ScheduleView
              projects={projects}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProjectId}
              onUpdateProgress={handleUpdateProgress}
            />
          </Suspense>
        );
      case 'ai-assistant':
        return (
          <Suspense fallback={<DashboardSkeleton />}>
            <AiAssistantView
              projects={projects}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProjectId}
              chatProps={chatProps}
            />
          </Suspense>
        );
      case 'reports':
        return (
          <Suspense fallback={<DashboardSkeleton />}>
            <ReportsView
              projects={projects}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProjectId}
            />
          </Suspense>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onGoHome={onGoHome}
        onOpenCreateModal={openCreateModal}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        projectCount={projects.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onGoHome={onGoHome}
          projects={projects}
          selectedProjectId={selectedProject?.id ?? ''}
          onSelectProject={setSelectedProjectId}
          onNewProjectClick={openCreateModal}
          onToggleChatDrawer={() => setChatDrawerOpen((prev) => !prev)}
          backendHealth={backendHealth}
        />

        <main className="blueprint-grid-subtle flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-5">
            {projectsError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-5 py-3.5 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200 sm:text-sm"
              >
                <div>
                  <strong className="font-semibold">Backend Connection Error: </strong>
                  <span>{projectsError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadProjects}
                  className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
                >
                  Retry Connection
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Create / Edit Project Slide-over Drawer */}
      <ProjectModalDrawer
        key={`${projectDrawerOpen ? 'open' : 'closed'}-${editingProject?.id ?? 'new'}`}
        isOpen={projectDrawerOpen}
        editingProject={editingProject}
        onClose={() => {
          setProjectDrawerOpen(false);
          setEditingProject(null);
        }}
        onSaveProject={handleSaveProject}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmModal
        project={deletingProject}
        onConfirm={handleDeleteProject}
        onCancel={() => setDeletingProject(null)}
      />

      {/* Side AI Chat Drawer */}
      <AnimatePresence>
        {chatDrawerOpen && (
          <div className="no-print fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChatDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              aria-label="AI Assistant Panel"
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#e4e1d8] bg-white shadow-2xl dark:border-white/10 dark:bg-[#111621]"
            >
              <AiChatPanel
                {...chatProps}
                selectedProject={selectedProject}
                onCloseDrawer={() => setChatDrawerOpen(false)}
                compact
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DashboardRouteWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const openCreate = Boolean(location.state?.openCreate);

  return (
    <DashboardWorkspace
      onGoHome={() => navigate('/')}
      openCreateOnMount={openCreate}
    />
  );
}

export default function App() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'BuildWise – Construction Planning & Cost Intelligence';
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#f6f5f0] text-sm font-semibold text-[#141923]">
                Loading BuildWise Studio...
              </div>
            }
          >
            <LazyIntroPage
              onEnterDashboard={() => navigate('/dashboard')}
              onNewProject={() => navigate('/dashboard', { state: { openCreate: true } })}
            />
          </Suspense>
        }
      />
      <Route path="/dashboard" element={<DashboardRouteWrapper />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
