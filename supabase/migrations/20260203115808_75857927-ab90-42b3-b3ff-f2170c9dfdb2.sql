-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create room_type enum
CREATE TYPE public.room_type AS ENUM ('standard', 'deluxe', 'suite', 'presidential');

-- Create room_status enum
CREATE TYPE public.room_status AS ENUM ('available', 'occupied', 'maintenance');

-- Create rooms table
CREATE TABLE public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number TEXT NOT NULL UNIQUE,
  type room_type NOT NULL DEFAULT 'standard',
  price DECIMAL(10, 2) NOT NULL,
  description TEXT,
  image_url TEXT,
  capacity INTEGER NOT NULL DEFAULT 2,
  amenities TEXT[] DEFAULT '{}',
  status room_status NOT NULL DEFAULT 'available',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create booking_status enum
CREATE TYPE public.booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  guests_count INTEGER NOT NULL DEFAULT 1,
  total_amount DECIMAL(10, 2) NOT NULL,
  status booking_status NOT NULL DEFAULT 'pending',
  special_requests TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT valid_dates CHECK (check_out_date > check_in_date)
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Security definer function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to check booking overlap (prevents double booking)
CREATE OR REPLACE FUNCTION public.check_booking_overlap(
  _room_id UUID,
  _check_in DATE,
  _check_out DATE,
  _exclude_booking_id UUID DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.bookings
    WHERE room_id = _room_id
      AND status NOT IN ('cancelled')
      AND (_exclude_booking_id IS NULL OR id != _exclude_booking_id)
      AND (
        (_check_in >= check_in_date AND _check_in < check_out_date)
        OR (_check_out > check_in_date AND _check_out <= check_out_date)
        OR (_check_in <= check_in_date AND _check_out >= check_out_date)
      )
  )
$$;

-- Trigger function to create profile and assign default role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at
  BEFORE UPDATE ON public.rooms
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own role"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles"
  ON public.profiles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for rooms
CREATE POLICY "Anyone can view available rooms"
  ON public.rooms FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage rooms"
  ON public.rooms FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for bookings
CREATE POLICY "Users can view their own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can create their own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.check_booking_overlap(room_id, check_in_date, check_out_date, NULL)
  );

CREATE POLICY "Users can update their pending bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can manage all bookings"
  ON public.bookings FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Insert sample rooms
INSERT INTO public.rooms (room_number, type, price, description, image_url, capacity, amenities, status) VALUES
('101', 'standard', 99.00, 'Cozy standard room with city view, perfect for solo travelers or couples.', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800', 2, ARRAY['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'], 'available'),
('102', 'standard', 99.00, 'Comfortable standard room with garden view and modern amenities.', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800', 2, ARRAY['WiFi', 'TV', 'Air Conditioning'], 'available'),
('201', 'deluxe', 179.00, 'Spacious deluxe room with premium bedding and stunning mountain views.', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', 3, ARRAY['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Balcony', 'Room Service'], 'available'),
('202', 'deluxe', 179.00, 'Elegant deluxe room featuring a king-size bed and luxury bathroom.', 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800', 3, ARRAY['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Jacuzzi'], 'available'),
('301', 'suite', 299.00, 'Luxurious suite with separate living area and panoramic city views.', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800', 4, ARRAY['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Balcony', 'Room Service', 'Jacuzzi', 'Kitchen'], 'available'),
('401', 'presidential', 599.00, 'The ultimate luxury experience with private terrace, butler service, and exclusive amenities.', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', 6, ARRAY['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Private Terrace', 'Butler Service', 'Jacuzzi', 'Kitchen', 'Private Pool'], 'available');