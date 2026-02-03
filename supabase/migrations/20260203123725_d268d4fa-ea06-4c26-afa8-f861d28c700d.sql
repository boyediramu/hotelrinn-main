-- Create a public storage bucket for room images
INSERT INTO storage.buckets (id, name, public)
VALUES ('room-images', 'room-images', true);

-- Allow public read access to room images
CREATE POLICY "Room images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'room-images');

-- Allow admins to upload room images
CREATE POLICY "Admins can upload room images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'room-images' AND has_role(auth.uid(), 'admin'));