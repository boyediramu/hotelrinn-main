import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/lib/auth';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-primary/95 backdrop-blur-sm border-b border-primary-foreground/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-serif font-bold text-primary-foreground">
              Hotel <span className="text-accent">RINN</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
              Home
            </Link>
            <Link to="/rooms" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
              Rooms
            </Link>
            {user && (
              <Link to="/my-bookings" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                My Bookings
              </Link>
            )}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                    <User className="w-4 h-4 mr-2" />
                    {user.email?.split('@')[0]}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => navigate('/admin')}>
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Admin Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10" onClick={() => navigate('/login')}>
                  Sign In
                </Button>
                <Button className="btn-gold" onClick={() => navigate('/signup')}>
                  Sign Up
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-primary-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-primary-foreground/10">
            <div className="flex flex-col gap-4">
              <Link
                to="/"
                className="text-primary-foreground/80 hover:text-primary-foreground transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/rooms"
                className="text-primary-foreground/80 hover:text-primary-foreground transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Rooms
              </Link>
              {user && (
                <Link
                  to="/my-bookings"
                  className="text-primary-foreground/80 hover:text-primary-foreground transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  My Bookings
                </Link>
              )}
              <div className="flex flex-col gap-2 pt-4 border-t border-primary-foreground/10">
                {user ? (
                  <>
                    <Button variant="ghost" className="text-primary-foreground justify-start" onClick={() => { navigate('/profile'); setIsOpen(false); }}>
                      <User className="w-4 h-4 mr-2" />
                      Profile
                    </Button>
                    {isAdmin && (
                      <Button variant="ghost" className="text-primary-foreground justify-start" onClick={() => { navigate('/admin'); setIsOpen(false); }}>
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Admin Dashboard
                      </Button>
                    )}
                    <Button variant="ghost" className="text-primary-foreground justify-start" onClick={() => { handleSignOut(); setIsOpen(false); }}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" className="text-primary-foreground justify-start" onClick={() => { navigate('/login'); setIsOpen(false); }}>
                      Sign In
                    </Button>
                    <Button className="btn-gold" onClick={() => { navigate('/signup'); setIsOpen(false); }}>
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
