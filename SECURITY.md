# Security Policy

## ON1ON Security Practices

At ON1ON, we take the security of our platform and our users' data seriously. This document outlines our security practices and how to report vulnerabilities.

## Security Features

### Data Protection
- **End-to-End Encryption**: All data transmitted between clients and servers uses TLS 1.3
- **Database Security**: Row Level Security (RLS) enforced on all Supabase tables
- **API Security**: All API endpoints require authentication via JWT tokens
- **Password Requirements**: Minimum 12 characters with complexity requirements (uppercase, lowercase, numbers, special characters)

### Application Security
- **Content Security Policy (CSP)**: Strict CSP headers to prevent XSS attacks
- **CORS Protection**: Whitelist-based CORS policy
- **CSRF Protection**: CSRF tokens on all state-changing operations
- **Security Headers**: HSTS, X-Frame-Options, X-Content-Type-Options, and more

### Authentication & Authorization
- **Supabase Auth**: Industry-standard authentication with automatic session management
- **JWT Tokens**: Secure, short-lived access tokens with automatic refresh
- **Multi-Factor Authentication**: Available for all accounts
- **Session Timeout**: Automatic logout after inactivity

### Infrastructure Security
- **Edge Functions**: Server-side processing for sensitive operations
- **Secrets Management**: All API keys stored in Supabase Edge Function secrets
- **Environment Isolation**: Separate development, staging, and production environments
- **Regular Updates**: Dependencies audited and updated regularly

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We appreciate the security research community's efforts in responsibly disclosing vulnerabilities. If you discover a security issue, please follow these guidelines:

### How to Report

**Email**: security@on1on.live

Please include:
- Description of the vulnerability
- Steps to reproduce the issue
- Potential impact assessment
- Suggested fix (if available)
- Your contact information

### What to Expect

1. **Acknowledgment**: We will acknowledge receipt of your report within 48 hours
2. **Initial Assessment**: We will provide an initial assessment within 5 business days
3. **Status Updates**: We will keep you informed of our progress
4. **Resolution**: We aim to resolve critical vulnerabilities within 30 days
5. **Disclosure**: We will coordinate with you on public disclosure timing

### Response Timeline

- **Critical Vulnerabilities**: Patched within 7 days
- **High Severity**: Patched within 30 days
- **Medium Severity**: Patched within 60 days
- **Low Severity**: Patched within 90 days

### Out of Scope

The following are considered out of scope:
- Social engineering attacks
- Physical attacks against ON1ON infrastructure
- Denial of Service (DoS) attacks
- Reports from automated tools without validation
- Issues in third-party services we don't control

### Responsible Disclosure

We kindly ask that you:
- Give us reasonable time to address the issue before public disclosure
- Make a good faith effort to avoid privacy violations and data destruction
- Do not exploit the vulnerability beyond what is necessary to demonstrate the issue

## Security Best Practices for Users

### For Operators
- Use strong, unique passwords
- Enable multi-factor authentication
- Keep your account information up to date
- Review your activity log regularly
- Report suspicious activity immediately

### For Developers
- Never commit sensitive credentials to version control
- Use environment variables for all secrets
- Keep dependencies up to date
- Follow secure coding practices
- Review our security documentation

## Security Updates

Security updates are released through:
- **GitHub Releases**: All security patches are documented
- **Email Notifications**: Critical security issues are communicated to all users
- **Status Page**: Real-time security incident updates at status.on1on.live

## Compliance

ON1ON complies with:
- **GDPR**: EU General Data Protection Regulation
- **CCPA**: California Consumer Privacy Act
- **PCI DSS**: Payment Card Industry Data Security Standard (via Stripe)

## Security Audit History

| Date       | Type           | Result  |
|------------|----------------|---------|
| 2026-01-04 | Internal Audit | Pass    |

## Contact

For security-related questions or concerns:
- **Security Team**: security@on1on.live
- **General Support**: support@on1on.live

## Acknowledgments

We would like to thank the security researchers who have helped us improve ON1ON's security:

(List will be updated as vulnerabilities are responsibly disclosed and fixed)

---

**Last Updated**: January 4, 2026
**Version**: 1.0.0
