import React, { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet, StatusBar, Platform } from 'react-native';
import NotesScreen from './screens/NotesScreen';
import StorageService from './utils/StorageService';

/**
 * Activity 06: Save My Data
 * Learn AsyncStorage to persist data locally
 */

export default function App() {
  const [notes, setNotes] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        const savedNotes = await StorageService.load('@notes_storage');
        if (Array.isArray(savedNotes)) {
          setNotes(savedNotes);
        }
      } catch (e) {
        console.warn('Error during app initialization:', e);
      } finally {
        setReady(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    if (ready) {
      StorageService.save('@notes_storage', notes).catch((err) => {
        console.error('Failed to save notes:', err);
      });
    }
  }, [notes, ready]);

  const addNote = (text) => {
    const newNote = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
      text,
      createdAt: Date.now(),
    };
    setNotes((prev) => [...prev, newNote]);
  };

  const deleteNote = (id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const clearNotes = async () => {
    try {
      await StorageService.remove('@notes_storage');
      setNotes([]);
    } catch (e) {
      console.error(e);
    }
  };

  if (!ready) return null;

  return (
    <SafeAreaView style={styles.container}>
      <NotesScreen
        notes={notes}
        onAddNote={addNote}
        onDeleteNote={deleteNote}
        onClearNotes={clearNotes}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
});
