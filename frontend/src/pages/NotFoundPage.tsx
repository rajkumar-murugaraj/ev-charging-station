import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import { HomeIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4">
      <div className="text-center animate-fade-in-up">
        {/* Animated 404 */}
        <div className="relative inline-block mb-6">
          <span className="text-[8rem] sm:text-[10rem] font-black text-gray-100 leading-none select-none">404</span>
          <div className="absolute inset-0 flex items-center justify-center">
            <MagnifyingGlassIcon className="h-16 w-16 text-emerald-500 animate-bounce" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">Page not found</h1>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex items-center justify-center gap-3">
          <Link to="/">
            <Button>
              <HomeIcon className="h-4 w-4 mr-2" /> Go Home
            </Button>
          </Link>
          <Link to="/stations">
            <Button variant="secondary">Find Stations</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
