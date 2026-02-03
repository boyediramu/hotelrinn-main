import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';

export interface Booking {
  id: string;
  user_id: string;
  room_id: string;
  check_in_date: string;
  check_out_date: string;
  guests_count: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  special_requests: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingWithRoom extends Booking {
  rooms: {
    room_number: string;
    type: 'standard' | 'deluxe' | 'suite' | 'presidential';
    price: number;
    image_url: string | null;
  };
}

export interface BookingWithDetails extends Booking {
  rooms: {
    room_number: string;
    type: 'standard' | 'deluxe' | 'suite' | 'presidential';
    price: number;
    image_url: string | null;
  };
  user_profile?: {
    full_name: string | null;
    email: string;
    phone: string | null;
  } | null;
}

export function useUserBookings() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['bookings', 'user', user?.id],
    queryFn: async () => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          rooms (
            room_number,
            type,
            price,
            image_url
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as BookingWithRoom[];
    },
    enabled: !!user,
  });
}

export function useAllBookings() {
  return useQuery({
    queryKey: ['bookings', 'all'],
    queryFn: async () => {
      // First get bookings with rooms
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select(`
          *,
          rooms (
            room_number,
            type,
            price,
            image_url
          )
        `)
        .order('created_at', { ascending: false });

      if (bookingsError) throw bookingsError;

      // Get unique user IDs
      const userIds = [...new Set(bookings.map(b => b.user_id))];
      
      // Fetch profiles for those users
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone')
        .in('id', userIds);

      if (profilesError) throw profilesError;

      // Map profiles to bookings
      const profileMap = new Map(profiles.map(p => [p.id, p]));
      
      return bookings.map(booking => ({
        ...booking,
        user_profile: profileMap.get(booking.user_id) || null,
      })) as BookingWithDetails[];
    },
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (booking: Omit<Booking, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
      const { data, error } = await supabase
        .from('bookings')
        .insert({ ...booking, status: 'pending' })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking created successfully!');
    },
    onError: (error: Error) => {
      if (error.message.includes('row-level security')) {
        toast.error('This room is not available for the selected dates');
      } else {
        toast.error('Failed to create booking: ' + error.message);
      }
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Booking['status'] }) => {
      const { data, error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success(`Booking ${status} successfully`);
    },
    onError: (error: Error) => {
      toast.error('Failed to update booking: ' + error.message);
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking cancelled successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to cancel booking: ' + error.message);
    },
  });
}
