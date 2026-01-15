
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace these with your actual Supabase URL and Anon Key
// In a real app, use environment variables (e.g., process.env.EXPO_PUBLIC_SUPABASE_URL)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://uufnhxgsoocejiaqtjap.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1Zm5oeGdzb29jZWppYXF0amFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0ODU1NjAsImV4cCI6MjA4NDA2MTU2MH0.-8oPkZGAzbbbr8hEldSuNxeBOzt3Fm7i_5MYox_-aIU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
