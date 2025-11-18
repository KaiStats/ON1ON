# Supabase Storage Setup Guide

## Required Storage Bucket: truck-photos

You need to create a storage bucket in Supabase for photo uploads to work.

### Steps to Create the Bucket

1. Go to your Supabase Dashboard:
   `https://supabase.com/dashboard/project/[YOUR-PROJECT-ID]`

2. Navigate to: **Storage** in the left sidebar

3. Click **"New bucket"**

4. Configure the bucket:
   - **Name:** `truck-photos`
   - **Public bucket:** ✅ **Yes** (Enable this)
   - **File size limit:** 10 MB
   - **Allowed MIME types:** Leave empty (or specify: `image/jpeg`, `image/png`, `image/jpg`, `image/heic`)

5. Click **"Create bucket"**

### Bucket Structure

The app automatically organizes files as:
```
truck-photos/
  └── {user_id}/
      ├── menu/
      │   └── {timestamp}.jpg
      ├── interior/
      │   └── {timestamp}.jpg
      └── exterior/
          └── {timestamp}.jpg
```

### Security Policies (RLS)

After creating the bucket, set up these Storage policies:

#### Policy 1: Allow Authenticated Users to Upload
```sql
-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload to own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'truck-photos' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

#### Policy 2: Allow Public Read Access
```sql
-- Allow public read access to all photos
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'truck-photos');
```

#### Policy 3: Allow Users to Delete Their Own Photos
```sql
-- Allow users to delete their own photos
CREATE POLICY "Users can delete own photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'truck-photos' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

### Verify Setup

To verify the bucket is working:

1. Log into your app
2. Navigate to Revenue Auditor
3. Try uploading a test photo
4. Check the Supabase Storage dashboard to see if the file appears

### Troubleshooting

**"Bucket not found" error:**
- Make sure the bucket name is exactly `truck-photos`
- Verify the bucket is set to **public**

**"Permission denied" error:**
- Check that RLS policies are created
- Verify the user is authenticated
- Ensure the policy uses `auth.uid()` correctly

**Photos not displaying:**
- Confirm the bucket is set to **public**
- Check that the public read policy exists
- Verify the URL format is correct

### File Upload Limits

The app validates:
- **Max file size:** 10 MB per photo
- **Allowed types:** JPG, PNG, HEIC
- **Mobile camera:** Automatically uses device camera on mobile

### Cost Considerations

Supabase Free Tier includes:
- **1 GB storage**
- **2 GB bandwidth per month**

Average photo size: 2-4 MB
Estimated capacity: ~250-500 photos in free tier

Monitor usage in: **Settings** → **Usage** → **Storage**
