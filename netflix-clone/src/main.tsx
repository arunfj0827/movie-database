import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './hooks/useAuth.tsx';
import { ProfilesProvider } from './hooks/useProfiles.tsx';
import { MyListProvider } from './hooks/useMyList.tsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <AuthProvider>
            <ProfilesProvider>
                <MyListProvider>
                    <App />
                </MyListProvider>
            </ProfilesProvider>
        </AuthProvider>
    </React.StrictMode>
);
