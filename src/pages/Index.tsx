import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Star, Shield, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserLayout } from '@/components/layout/UserLayout';
import { RoomCard } from '@/components/rooms/RoomCard';
import { useAvailableRooms } from '@/hooks/useRooms';

const features = [
  {
    icon: Star,
    title: 'Premium Quality',
    description: 'Experience world-class amenities and exceptional service.',
  },
  {
    icon: Shield,
    title: 'Secure Booking',
    description: 'Your reservations are protected with our secure system.',
  },
  {
    icon: Clock,
    title: '24/7 Service',
    description: 'Round-the-clock concierge service for all your needs.',
  },
];

export default function Index() {
  const navigate = useNavigate();
  const { data: rooms, isLoading } = useAvailableRooms();
  const featuredRooms = rooms?.slice(0, 3);

  return (
    <UserLayout>
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920)',
          }}
        >
          <div className="absolute inset-0 hero-overlay" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-primary-foreground mb-6 animate-fade-in">
              Experience Luxury
              <br />
              <span className="text-gradient-gold">Beyond Compare</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 animate-fade-in">
              Discover the perfect blend of elegance and comfort at Hotel RINN.
              Where every stay becomes an unforgettable journey.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in">
              <Button
                size="lg"
                className="btn-gold text-lg px-8"
                onClick={() => navigate('/rooms')}
              >
                Book Your Stay
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-accent text-accent bg-primary/50 hover:bg-accent hover:text-accent-foreground"
                onClick={() => navigate('/rooms')}
              >
                Explore Rooms
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Why Choose Hotel RINN
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We pride ourselves on delivering exceptional experiences that exceed expectations.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="card-elegant p-8 text-center animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Rooms Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">
                Featured Rooms
              </h2>
              <p className="text-muted-foreground">
                Discover our most popular accommodations
              </p>
            </div>
            <Link
              to="/rooms"
              className="hidden md:flex items-center gap-2 text-accent hover:text-accent/80 font-medium transition-colors"
            >
              View All Rooms
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card-elegant h-80 animate-pulse bg-muted" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredRooms?.map((room) => (
                <RoomCard
                  key={room.id}
                  id={room.id}
                  roomNumber={room.room_number}
                  type={room.type}
                  price={room.price}
                  description={room.description || ''}
                  imageUrl={room.image_url || '/placeholder.svg'}
                  capacity={room.capacity}
                  amenities={room.amenities}
                  status={room.status}
                />
              ))}
            </div>
          )}

          <div className="mt-8 text-center md:hidden">
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 text-accent hover:text-accent/80 font-medium transition-colors"
            >
              View All Rooms
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-foreground mb-4">
            Ready for an Unforgettable Stay?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Book your room today and experience the luxury and comfort that Hotel RINN has to offer.
          </p>
          <Button
            size="lg"
            className="btn-gold text-lg px-8"
            onClick={() => navigate('/rooms')}
          >
            Book Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>
    </UserLayout>
  );
}
