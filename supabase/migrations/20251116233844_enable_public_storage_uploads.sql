/*
  # Enable Public Storage Uploads for Images
  
  1. Purpose
    - Allow unauthenticated users to upload images to the 'truck-photos' bucket
    - Enable public read access to uploaded images
    - Allow authenticated users to delete their own uploads
  
  2. Security Considerations
    - Public uploads are limited to the 'truck-photos' bucket only
    - File size limits and type restrictions are enforced at application level
    - Users can only delete their own uploaded files (authenticated only)
    - Public read access enables sharing and displaying images without authentication
  
  3. Storage Policies Created
    - INSERT: Allow public uploads to 'truck-photos' bucket
    - SELECT: Allow public reads from 'truck-photos' bucket  
    - DELETE: Allow authenticated users to delete their own files only
  
  Note: The bucket 'truck-photos' must already exist. These policies enable
  the ImageUpload component to work for both authenticated and public users.
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public uploads to truck-photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads from truck-photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated deletes of own files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated updates of own files" ON storage.objects;

-- Allow anyone to upload images to truck-photos bucket
CREATE POLICY "Allow public uploads to truck-photos"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'truck-photos');

-- Allow anyone to read images from truck-photos bucket
CREATE POLICY "Allow public reads from truck-photos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'truck-photos');

-- Allow authenticated users to delete their own images
CREATE POLICY "Allow authenticated deletes of own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'truck-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to update their own images
CREATE POLICY "Allow authenticated updates of own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'truck-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'truck-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);
