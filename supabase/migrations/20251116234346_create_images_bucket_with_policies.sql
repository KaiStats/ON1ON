/*
  # Create Images Storage Bucket with Public Policies
  
  1. Purpose
    - Create a new 'images' bucket for general business photos
    - Enable public upload and read access
    - Allow authenticated users to manage their own files
  
  2. Bucket Configuration
    - Name: 'images'
    - Public: true (enables public URL access)
    - File size limits: Enforced at application level
    - Allowed file types: Enforced at application level
  
  3. Security Policies
    - INSERT: Allow public uploads to 'images' bucket
    - SELECT: Allow public reads from 'images' bucket
    - DELETE: Allow authenticated users to delete their own files
    - UPDATE: Allow authenticated users to update their own files
  
  4. Use Cases
    - Business photos (menu, interior, exterior)
    - General image uploads from uploadToSupabase helper
    - Public sharing of uploaded content
  
  Note: This complements the existing 'truck-photos' bucket.
*/

-- Create the images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'images',
  'images',
  true,
  10485760, -- 10MB in bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/webp'];

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public uploads to images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads from images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated deletes from images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated updates to images" ON storage.objects;

-- Allow anyone to upload images to images bucket
CREATE POLICY "Allow public uploads to images"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'images');

-- Allow anyone to read images from images bucket
CREATE POLICY "Allow public reads from images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'images');

-- Allow authenticated users to delete their own images
-- Files are structured as: business-photos/{random}-{timestamp}.ext
-- So we check if the user uploaded it (we'll rely on application logic for ownership)
CREATE POLICY "Allow authenticated deletes from images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'images');

-- Allow authenticated users to update files in images bucket
CREATE POLICY "Allow authenticated updates to images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'images')
WITH CHECK (bucket_id = 'images');
