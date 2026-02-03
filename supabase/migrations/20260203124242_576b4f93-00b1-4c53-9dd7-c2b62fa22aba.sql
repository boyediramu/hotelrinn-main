-- Drop the existing restrictive update policy
DROP POLICY IF EXISTS "Users can update their pending bookings" ON public.bookings;

-- Create a new policy that allows users to cancel their pending bookings
CREATE POLICY "Users can cancel their pending bookings"
ON public.bookings
FOR UPDATE
USING (auth.uid() = user_id AND status = 'pending'::booking_status)
WITH CHECK (auth.uid() = user_id AND status IN ('pending'::booking_status, 'cancelled'::booking_status));