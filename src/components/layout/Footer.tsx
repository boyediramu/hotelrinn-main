import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-serif font-bold mb-4">
              Hotel <span className="text-accent">RINN</span>
            </h3>
            <p className="text-primary-foreground/70 mb-4 max-w-md">
              Experience luxury and comfort at its finest. Our hotel offers world-class amenities
              and exceptional service for an unforgettable stay.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-primary-foreground/70 hover:text-accent transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/rooms" className="text-primary-foreground/70 hover:text-accent transition-colors">
                  Rooms
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="text-primary-foreground/70 hover:text-accent transition-colors">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-primary-foreground/70">
                <Phone className="w-4 h-4 text-accent" />
                +91 7981617968
              </li>
              <li className="flex items-center gap-2 text-primary-foreground/70">
                <Mail className="w-4 h-4 text-accent" />
                hotelrinn@gmail.com
              </li>
              <li className="flex items-start gap-2 text-primary-foreground/70">
                <MapPin className="w-4 h-4 text-accent mt-1" />
                <span>Lakdikapul Bazarghat Road<br />Hyderabad, 500004</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-8 pt-8 text-center text-primary-foreground/50">
          <p>&copy; 2025 Hotel RINN. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
