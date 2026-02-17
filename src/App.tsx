import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { AuthForm } from './components/AuthForm';
import { HealthEntryForm } from './components/HealthEntryForm';
import { HealthEntriesList } from './components/HealthEntriesList';
import { HealthChart } from './components/HealthChart';
import { useHealthData } from './hooks/useHealthData';
import { exportToCSV } from './utils/csvExport';
import { Download, LogOut, BarChart3, List } from 'lucide-react';
import type { HealthEntry } from './lib/database.types';
import type { TimeRange } from './types';
import type { User } from '@supabase/supabase-js';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'form' | 'list' | 'charts'>('form');
  const [editingEntry, setEditingEntry] = useState<HealthEntry | undefined>(undefined);
  const [timeRange, setTimeRange] = useState<TimeRange>('week');

  useEffect(() => {
    console.log('App mounted');

    const checkSession = async () => {
      try {
        console.log('Checking session...');
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Session error:', error);
        } else {
          console.log('Session:', session?.user?.email);
          setUser(session?.user ?? null);
        }
      } catch (err) {
        console.error('Exception getting session:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('Auth state changed:', _event);
      setUser(session?.user ?? null);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const userId = user?.id || null;
  const { entries, loading: dataLoading, addEntry, updateEntry, deleteEntry } = useHealthData(userId);

  const handleSignIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const handleSignUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (editingEntry) {
        await updateEntry(editingEntry.id, data);
        setEditingEntry(undefined);
      } else {
        await addEntry(data);
      }
    } catch (err) {
      console.error('Form submit error:', err);
      throw err;
    }
  };

  const handleEdit = (entry: HealthEntry) => {
    setEditingEntry(entry);
    setActiveTab('form');
  };

  const handleCancelEdit = () => {
    setEditingEntry(undefined);
  };

  const handleExportCSV = () => {
    try {
      const filename = `health_data_${new Date().toISOString().split('T')[0]}.csv`;
      exportToCSV(entries, filename);
    } catch (err) {
      console.error('Export error:', err);
    }
  };

  console.log('App render:', { loading, user: user?.email });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600 text-lg">Chargement...</div>
      </div>
    );
  }

  if (!user) {
    console.log('Showing auth form');
    return <AuthForm onSignIn={handleSignIn} onSignUp={handleSignUp} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Suivi de Santé</h1>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                disabled={entries.length === 0}
              >
                <Download className="w-4 h-4" />
                Exporter CSV
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex gap-2 bg-white rounded-lg shadow-sm p-1">
          <button
            onClick={() => setActiveTab('form')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'form'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <List className="w-4 h-4" />
            Saisie
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'list'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <List className="w-4 h-4" />
            Historique
          </button>
          <button
            onClick={() => setActiveTab('charts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'charts'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Graphiques
          </button>
        </div>

        {activeTab === 'form' && (
          <HealthEntryForm
            onSubmit={handleFormSubmit}
            existingEntry={editingEntry}
            onCancel={editingEntry ? handleCancelEdit : undefined}
          />
        )}

        {activeTab === 'list' && (
          <div>
            {dataLoading ? (
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <div className="text-gray-600">Chargement des données...</div>
              </div>
            ) : (
              <HealthEntriesList
                entries={entries}
                onEdit={handleEdit}
                onDelete={deleteEntry}
              />
            )}
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setTimeRange('week')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    timeRange === 'week'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Semaine
                </button>
                <button
                  onClick={() => setTimeRange('month')}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    timeRange === 'month'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Mois
                </button>
              </div>
            </div>

            <HealthChart entries={entries} metric="sleep_hours" timeRange={timeRange} />
            <HealthChart entries={entries} metric="seizure_count" timeRange={timeRange} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
