import {createRoot} from 'react-dom/client';
import {AuthGate} from './components/Auth/AuthGate';
import './index.css';

// AuthGate cek sesi login dulu, lalu menampilkan halaman Masuk/Daftar atau aplikasi PasKal.
createRoot(document.getElementById('root')!).render(<AuthGate />);
