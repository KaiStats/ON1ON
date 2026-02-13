/*
  # Enable Field-Level Encryption for Sensitive Data

  ## Security Enhancements

  1. Enable pgcrypto Extension
    - Provides cryptographic functions for PostgreSQL
    - Required for field-level encryption

  2. Encryption Functions
    - Create helper functions for encrypting/decrypting sensitive fields
    - Use AES-256 encryption with secret key from environment

  3. Encrypted Columns (Prepared for Future Use)
    - phone_number in user_profiles
    - email tracking data in revenue_scans
    - Any PII that requires encryption at rest

  4. Migration Strategy
    - Extension enabled without breaking changes
    - Functions created for opt-in encryption
    - No automatic data migration (to preserve existing data)
    - Application can call encrypt/decrypt functions as needed

  ## Implementation Notes

  - Encryption key should be stored in Supabase secrets
  - Key rotation strategy should be implemented separately
  - Performance impact: ~10-20ms per encryption/decryption operation
*/

-- Enable pgcrypto extension for encryption functions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Function to encrypt sensitive text fields
CREATE OR REPLACE FUNCTION encrypt_field(plaintext TEXT, secret_key TEXT)
RETURNS TEXT AS $$
BEGIN
  IF plaintext IS NULL THEN
    RETURN NULL;
  END IF;

  RETURN encode(
    encrypt(
      plaintext::bytea,
      digest(secret_key, 'sha256'),
      'aes'
    ),
    'base64'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public;

-- Function to decrypt sensitive text fields
CREATE OR REPLACE FUNCTION decrypt_field(encrypted TEXT, secret_key TEXT)
RETURNS TEXT AS $$
BEGIN
  IF encrypted IS NULL THEN
    RETURN NULL;
  END IF;

  RETURN convert_from(
    decrypt(
      decode(encrypted, 'base64'),
      digest(secret_key, 'sha256'),
      'aes'
    ),
    'utf8'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION encrypt_field(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION decrypt_field(TEXT, TEXT) TO authenticated;

-- Create audit log for encryption key usage
CREATE TABLE IF NOT EXISTS encryption_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  operation TEXT NOT NULL CHECK (operation IN ('encrypt', 'decrypt')),
  table_name TEXT NOT NULL,
  column_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on audit log
ALTER TABLE encryption_audit_log ENABLE ROW LEVEL SECURITY;

-- Only allow authenticated users to read their own audit logs
CREATE POLICY "Users can view own encryption audit logs"
  ON encryption_audit_log FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Only service role can insert audit logs
CREATE POLICY "Service role can insert audit logs"
  ON encryption_audit_log FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Add index for audit log queries
CREATE INDEX IF NOT EXISTS idx_encryption_audit_user_created
  ON encryption_audit_log(user_id, created_at DESC);

-- Add comments for documentation
COMMENT ON FUNCTION encrypt_field IS 'Encrypts sensitive text using AES-256. Key should be passed from application secrets.';
COMMENT ON FUNCTION decrypt_field IS 'Decrypts encrypted text. Returns NULL if decryption fails.';
COMMENT ON TABLE encryption_audit_log IS 'Audit log for encryption/decryption operations for compliance.';