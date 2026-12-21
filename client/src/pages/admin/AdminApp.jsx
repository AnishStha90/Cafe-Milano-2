import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';
import PageLoader from '../../components/layout/PageLoader';
import Login from './Login';
import Overview from './Overview';
import Products from './Products';
import GalleryAdmin from './GalleryAdmin';
import Enquiries from './Enquiries';
import Subscribers from './Subscribers';
import ContentEditor from './ContentEditor';
import Account from './Account';

function RequireAuth({ children }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'checking') return <PageLoader />;
  if (status !== 'authenticated') return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return children;
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <title>Admin | Cafe Milano</title>
      <meta name="robots" content="noindex, nofollow" />
      <Routes>
        <Route path="login" element={<Login />} />
        <Route
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Overview />} />
          <Route path="products" element={<Products />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="subscribers" element={<Subscribers />} />
          <Route path="content" element={<ContentEditor />} />
          <Route path="account" element={<Account />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AuthProvider>
  );
}
