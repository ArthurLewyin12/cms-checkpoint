import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import RequireRole from './components/RequireRole';
import Home from './pages/Home';
import Articles from './pages/Articles';
import PostPage from './pages/PostPage';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import StudioLayout from './pages/studio/StudioLayout';
import Dashboard from './pages/studio/Dashboard';
import StudioPosts from './pages/studio/StudioPosts';
import PostEditor from './pages/studio/PostEditor';
import StudioCategories from './pages/studio/StudioCategories';
import StudioComments from './pages/studio/StudioComments';
import StudioUsers from './pages/studio/StudioUsers';

export default function App() {
  return (
    <Routes>
      <Route
        path="/studio"
        element={
          <RequireRole role="author">
            <StudioLayout />
          </RequireRole>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="posts" element={<StudioPosts />} />
        <Route path="posts/new" element={<PostEditor />} />
        <Route path="posts/:id" element={<PostEditor />} />
        <Route path="categories" element={<RequireRole role="editor"><StudioCategories /></RequireRole>} />
        <Route path="comments" element={<RequireRole role="editor"><StudioComments /></RequireRole>} />
        <Route path="users" element={<RequireRole role="admin"><StudioUsers /></RequireRole>} />
      </Route>
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}

function PublicSite() {
  return (
    <div className="site">
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:slug" element={<PostPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
