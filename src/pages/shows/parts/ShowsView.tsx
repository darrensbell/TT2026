import React, { useState } from 'react';
import Header from '../../../components/Layout/Header';
import ShowModal from '../modals/ShowModal';
import DeleteConfirmationModal from '../../../components/Modals/DeleteConfirmationModal';
import { ShowDefinition } from '../../../types';
import { VaultStats, VaultKPIs } from '../../../services/vault/vaultService';
import {
  unarchiveEvent,
  archiveEvent,
} from '../../../services/shows/archiveService';
import { useDebounce } from '../../../hooks/useDebounce';
import { Archive, Clapperboard } from 'lucide-react';

// Imported Sub-components
import ShowsHeaderControls from './ShowsHeaderControls';
import {
  SuccessBanner,
  SaveErrorModal,
  PageErrorBanner,
} from './ShowsStateDisplays';
import ShowsTable from './ShowsTable';
import VaultTab from './VaultTab';

interface Props {
  shows: ShowDefinition[];
  loading: boolean;
  error?: string | null;
  onRefresh: () => void;
  onSave: (show: Partial<ShowDefinition>) => Promise<void>;
  onDelete: (showId: string) => Promise<void>;
  vaultStats?: VaultStats[];
  vaultKpis?: VaultKPIs | null;
  onViewAutopsy?: (eventName: string) => void;
}

const ShowsView: React.FC<Props> = ({
  shows,
  loading,
  error,
  onRefresh,
  onSave,
  onDelete,
  vaultStats,
  vaultKpis,
  onViewAutopsy,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);

  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShow, setEditingShow] = useState<ShowDefinition | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [showToDelete, setShowToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filter Logic
  const filteredShows = shows
    .filter((s) =>
      activeTab === 'archived' ? !!s.is_archived : !s.is_archived
    )
    .filter(
      (s) =>
        s.event_name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        s.venue_name.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

  // Actions
  const handleEdit = (show: ShowDefinition) => {
    setEditingShow(show);
    setIsModalOpen(true);
    setSaveError(null);
  };

  const handleAddNew = () => {
    setEditingShow(null);
    setIsModalOpen(true);
    setSaveError(null);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleSaveWrapper = async (data: Partial<ShowDefinition>) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      await onSave(data);
      setIsModalOpen(false);
      onRefresh();
      showSuccess('Show saved successfully');
    } catch (error: any) {
      console.error(error);
      if (error?.code === '23505') {
        setSaveError(
          "Update blocked by RLS. Please run the SQL Policy for 'UPDATE' on 'shows'."
        );
      } else if (error?.code === '42501') {
        setSaveError('Permission denied. RLS is blocking this action.');
      } else {
        setSaveError(error.message || 'Failed to save show.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Trigger Delete Modal
  const requestDelete = (showId: string, name: string) => {
    setShowToDelete({ id: showId, name });
    setIsDeleteModalOpen(true);
  };

  // Execute Actual Delete
  const confirmDelete = async () => {
    if (!showToDelete) return;

    setIsDeleting(true);
    try {
      await onDelete(showToDelete.id);
      setIsDeleteModalOpen(false);
      setShowToDelete(null);
      onRefresh();
      showSuccess('Show deleted successfully');
    } catch (error: any) {
      console.error(error);
      alert(`Failed to delete show: ${error.message || 'Unknown error'}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUnarchive = async (eventName: string) => {
    if (window.confirm(`Restore "${eventName}" to active status?`)) {
      try {
        await unarchiveEvent(eventName);
        onRefresh();
        showSuccess('Show restored successfully');
      } catch (error: any) {
        console.error(error);
        alert('Failed to restore show');
      }
    }
  };

  const handleArchive = async (eventName: string) => {
    if (
      window.confirm(
        `Archive "${eventName}"?\n\nThis will move all performances of this production to the Vault. It will no longer appear on the main dashboard.`
      )
    ) {
      try {
        await archiveEvent(eventName);
        onRefresh();
        showSuccess('Show archived to Vault');
      } catch (error: any) {
        console.error(error);
        alert('Failed to archive show');
      }
    }
  };

  return (
    <div className="h-full flex flex-col bg-transparent font-sans relative">
      {/* Fixed: Header component does not accept centerContent or rightActions props */}
      <Header />

      <SuccessBanner msg={successMsg} />

      <SaveErrorModal
        error={saveError}
        isOpen={isModalOpen}
        onClose={() => setSaveError(null)}
      />

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-[1600px] mx-auto">
          <div className="mb-8 flex flex-col md:flex-row justify-between md:items-end gap-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Production Management
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                {activeTab === 'active'
                  ? 'Configure active events, venues, and performance targets.'
                  : 'Historical analysis and post-mortem intelligence.'}
              </p>
            </div>

            {/* TABS */}
            <div className="flex bg-slate-200 dark:bg-slate-900 p-1 rounded-xl border border-slate-300 dark:border-white/5 transition-colors">
              <button
                onClick={() => setActiveTab('active')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  activeTab === 'active'
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-white/5'
                }`}
              >
                <Clapperboard className="w-4 h-4" />
                Active Inventory
              </button>
              <button
                onClick={() => setActiveTab('archived')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  activeTab === 'archived'
                    ? 'bg-amber-600 text-white shadow-lg'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-white/5'
                }`}
              >
                <Archive className="w-4 h-4" />
                The Vault (Archived)
              </button>
            </div>
          </div>

          <PageErrorBanner error={error || null} />

          {loading ? (
            <div className="text-center py-20 text-slate-500 animate-pulse">
              Loading show registry...
            </div>
          ) : activeTab === 'active' ? (
            <ShowsTable
              shows={filteredShows}
              error={error}
              onUnarchive={handleUnarchive}
              onEdit={handleEdit}
              onDelete={requestDelete}
              onArchive={handleArchive}
            />
          ) : (
            <VaultTab
              shows={filteredShows}
              stats={vaultStats || []}
              kpis={vaultKpis || null}
              onViewAutopsy={onViewAutopsy || (() => {})}
              onUnarchive={handleUnarchive}
              onDelete={requestDelete}
            />
          )}
        </div>
      </main>

      {/* Edit/Add Modal */}
      <ShowModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSaveError(null);
        }}
        showToEdit={editingShow}
        onSave={handleSaveWrapper}
        isSaving={isSaving}
      />

      {/* Secure Delete Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        showName={showToDelete?.name || 'Unknown Show'}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default ShowsView;
