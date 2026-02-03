import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, differenceInDays, addDays } from 'date-fns';
import { CalendarIcon, Users, Check, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { UserLayout } from '@/components/layout/UserLayout';
import { useRoom } from '@/hooks/useRooms';
import { useCreateBooking } from '@/hooks/useBookings';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function BookRoom() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const { data: room, isLoading: roomLoading } = useRoom(roomId);
  const createBooking = useCreateBooking();

  const [checkIn, setCheckIn] = useState<Date | undefined>();
  const [checkOut, setCheckOut] = useState<Date | undefined>();
  const [guests, setGuests] = useState('1');
  const [specialRequests, setSpecialRequests] = useState('');

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    return differenceInDays(checkOut, checkIn);
  }, [checkIn, checkOut]);

  const totalAmount = useMemo(() => {
    if (!room || nights <= 0) return 0;
    return room.price * nights;
  }, [room, nights]);

  const handleBook = async () => {
    if (!user || !room || !checkIn || !checkOut) return;

    await createBooking.mutateAsync({
      user_id: user.id,
      room_id: room.id,
      check_in_date: format(checkIn, 'yyyy-MM-dd'),
      check_out_date: format(checkOut, 'yyyy-MM-dd'),
      guests_count: parseInt(guests),
      total_amount: totalAmount,
      special_requests: specialRequests || null,
    });

    navigate('/my-bookings');
  };

  if (roomLoading || authLoading) {
    return (
      <UserLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </UserLayout>
    );
  }

  if (!room) {
    return (
      <UserLayout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <p className="text-muted-foreground mb-4">Room not found</p>
          <Button onClick={() => navigate('/rooms')}>Browse Rooms</Button>
        </div>
      </UserLayout>
    );
  }

  if (!user) {
    return (
      <UserLayout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <p className="text-foreground text-lg mb-2">Sign in to book this room</p>
          <p className="text-muted-foreground mb-6">
            Create an account or sign in to continue with your booking.
          </p>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => navigate('/login')}>
              Sign In
            </Button>
            <Button className="btn-gold" onClick={() => navigate('/signup')}>
              Sign Up
            </Button>
          </div>
        </div>
      </UserLayout>
    );
  }

  const typeColors: Record<string, string> = {
    standard: 'bg-secondary text-secondary-foreground',
    deluxe: 'bg-navy-light text-primary-foreground',
    suite: 'bg-gold text-accent-foreground',
    presidential: 'bg-gradient-to-r from-gold to-gold-dark text-accent-foreground',
  };

  return (
    <UserLayout>
      <div className="container mx-auto px-4 py-8 pt-24">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Room Details */}
          <div>
            <div className="relative rounded-lg overflow-hidden mb-6">
              <img
                src={room.image_url || '/placeholder.svg'}
                alt={`Room ${room.room_number}`}
                className="w-full h-80 object-cover"
              />
              <Badge className={cn('absolute top-4 left-4 capitalize', typeColors[room.type])}>
                {room.type}
              </Badge>
            </div>

            <h1 className="text-3xl font-serif font-bold text-foreground mb-2">
              Room {room.room_number}
            </h1>

            <div className="flex items-center gap-2 text-muted-foreground mb-4">
              <Users className="w-4 h-4" />
              <span>Up to {room.capacity} guests</span>
            </div>

            <p className="text-muted-foreground mb-6">{room.description}</p>

            <div className="mb-6">
              <h3 className="font-semibold text-foreground mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {room.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="flex items-center gap-1 text-sm bg-muted px-3 py-1.5 rounded-full"
                  >
                    <Check className="w-3 h-3 text-success" />
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="card-elegant p-6">
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-3xl font-bold text-accent">₹{room.price}</span>
              <span className="text-muted-foreground">per night</span>
            </div>

            <div className="space-y-4">
              {/* Check-in Date */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Check-in Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !checkIn && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {checkIn ? format(checkIn, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkIn}
                      onSelect={(date) => {
                        setCheckIn(date);
                        if (date && checkOut && date >= checkOut) {
                          setCheckOut(addDays(date, 1));
                        }
                      }}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Check-out Date */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Check-out Date
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !checkOut && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {checkOut ? format(checkOut, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkOut}
                      onSelect={setCheckOut}
                      disabled={(date) => date <= (checkIn || new Date())}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Guests */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Number of Guests
                </label>
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select guests" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: room.capacity }, (_, i) => i + 1).map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Special Requests */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Special Requests (Optional)
                </label>
                <Textarea
                  placeholder="Any special requests or preferences..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Price Summary */}
              {nights > 0 && (
                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      ₹{room.price} × {nights} {nights === 1 ? 'night' : 'nights'}
                    </span>
                    <span className="text-foreground">₹{totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-accent">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              )}

              <Button
                className="w-full btn-gold"
                size="lg"
                disabled={!checkIn || !checkOut || nights <= 0 || createBooking.isPending}
                onClick={handleBook}
              >
                {createBooking.isPending ? 'Booking...' : 'Confirm Booking'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
