import { format } from 'date-fns';
import { Calendar, MapPin, Users, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { UserLayout } from '@/components/layout/UserLayout';
import { useUserBookings, useCancelBooking } from '@/hooks/useBookings';
import { useAuth } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  pending: 'bg-warning/20 text-warning border-warning/30',
  confirmed: 'bg-success/20 text-success border-success/30',
  cancelled: 'bg-destructive/20 text-destructive border-destructive/30',
  completed: 'bg-muted text-muted-foreground border-border',
};

export default function MyBookings() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const { data: bookings, isLoading: bookingsLoading } = useUserBookings();
  const cancelBooking = useCancelBooking();

  if (authLoading) {
    return (
      <UserLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </UserLayout>
    );
  }

  if (!user) {
    return (
      <UserLayout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <p className="text-foreground text-lg mb-2">Sign in to view your bookings</p>
          <p className="text-muted-foreground mb-6">
            Create an account or sign in to see your booking history.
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

  return (
    <UserLayout>
      {/* Header */}
      <section className="bg-primary py-16 pt-24">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-serif font-bold text-primary-foreground mb-4">
            My Bookings
          </h1>
          <p className="text-primary-foreground/80">
            View and manage your hotel reservations
          </p>
        </div>
      </section>

      {/* Bookings List */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {bookingsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card-elegant h-40 animate-pulse bg-muted" />
              ))}
            </div>
          ) : bookings?.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg mb-4">
                You haven't made any bookings yet.
              </p>
              <Button className="btn-gold" onClick={() => navigate('/rooms')}>
                Browse Rooms
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings?.map((booking) => (
                <div
                  key={booking.id}
                  className="card-elegant p-4 md:p-6 flex flex-col md:flex-row gap-4"
                >
                  {/* Room Image */}
                  <div className="w-full md:w-48 h-32 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={booking.rooms.image_url || '/placeholder.svg'}
                      alt={`Room ${booking.rooms.room_number}`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Booking Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-foreground">
                          Room {booking.rooms.room_number}
                        </h3>
                        <span className="text-sm text-muted-foreground capitalize">
                          {booking.rooms.type} Room
                        </span>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn('capitalize', statusColors[booking.status])}
                      >
                        {booking.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {format(new Date(booking.check_in_date), 'MMM d')} -{' '}
                          {format(new Date(booking.check_out_date), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>{booking.guests_count} guests</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>Room {booking.rooms.room_number}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-lg font-semibold text-accent">
                        ₹{booking.total_amount.toFixed(2)}
                      </p>

                      {booking.status === 'pending' && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-destructive border-destructive/30 hover:bg-destructive/10"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Cancel
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to cancel this booking? This action cannot be
                                undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => cancelBooking.mutate(booking.id)}
                              >
                                Cancel Booking
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </UserLayout>
  );
}
