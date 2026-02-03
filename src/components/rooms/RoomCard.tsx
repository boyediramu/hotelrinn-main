import { useNavigate } from 'react-router-dom';
import { Users, Wifi, Tv, Wind, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface RoomCardProps {
  id: string;
  roomNumber: string;
  type: 'standard' | 'deluxe';
  price: number;
  description: string;
  imageUrl: string;
  capacity: number;
  amenities: string[];
  status: 'available' | 'occupied' | 'maintenance';
}

const typeColors = {
  standard: 'bg-secondary text-secondary-foreground',
  deluxe: 'bg-navy-light text-primary-foreground',
};

const amenityIcons: Record<string, typeof Wifi> = {
  WiFi: Wifi,
  TV: Tv,
  'Air Conditioning': Wind,
  'Mini Bar': Coffee,
};

export function RoomCard({
  id,
  roomNumber,
  type,
  price,
  description,
  imageUrl,
  capacity,
  amenities,
  status,
}: RoomCardProps) {
  const navigate = useNavigate();
  const isAvailable = status === 'available';

  return (
    <div className="card-elegant overflow-hidden group animate-fade-in">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={imageUrl}
          alt={`Room ${roomNumber}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <Badge className={cn('capitalize', typeColors[type])}>
            {type}
          </Badge>
        </div>
        {!isAvailable && (
          <div className="absolute inset-0 bg-foreground/60 flex items-center justify-center">
            <span className="text-primary-foreground font-semibold uppercase tracking-wider">
              {status === 'occupied' ? 'Occupied' : 'Under Maintenance'}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-serif text-xl font-semibold text-foreground">
              Room {roomNumber}
            </h3>
            <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
              <Users className="w-4 h-4" />
              <span>Up to {capacity} guests</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-accent">₹{price}</p>
            <p className="text-xs text-muted-foreground">per night</p>
          </div>
        </div>

        <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
          {description}
        </p>

        {/* Amenities */}
        <div className="flex flex-wrap gap-2 mb-4">
          {amenities.slice(0, 4).map((amenity) => {
            const Icon = amenityIcons[amenity] || Coffee;
            return (
              <span
                key={amenity}
                className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded"
              >
                <Icon className="w-3 h-3" />
                {amenity}
              </span>
            );
          })}
          {amenities.length > 4 && (
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              +{amenities.length - 4} more
            </span>
          )}
        </div>

        <Button
          className="w-full btn-gold"
          disabled={!isAvailable}
          onClick={() => navigate(`/book/${id}`)}
        >
          {isAvailable ? 'Book Now' : 'Not Available'}
        </Button>
      </div>
    </div>
  );
}
