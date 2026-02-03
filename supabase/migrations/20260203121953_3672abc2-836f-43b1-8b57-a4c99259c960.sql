-- First, update any existing rooms with suite or presidential to deluxe
UPDATE public.rooms SET type = 'deluxe' WHERE type IN ('suite', 'presidential');

-- Create a new enum type with only standard and deluxe
CREATE TYPE room_type_new AS ENUM ('standard', 'deluxe');

-- Alter the column to use the new type
ALTER TABLE public.rooms 
  ALTER COLUMN type DROP DEFAULT,
  ALTER COLUMN type TYPE room_type_new USING type::text::room_type_new,
  ALTER COLUMN type SET DEFAULT 'standard'::room_type_new;

-- Drop the old enum
DROP TYPE room_type;

-- Rename the new enum to the original name
ALTER TYPE room_type_new RENAME TO room_type;