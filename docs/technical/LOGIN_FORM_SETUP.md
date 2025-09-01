# Login Form Setup and Usage

## Overview

The login form has been updated to use Supabase authentication with client-side form handling and toast notifications. The form no longer relies on server-side form actions and instead handles authentication directly in the browser.

## Features

- **Client-side authentication** using Supabase Auth
- **Toast notifications** for success and error messages
- **Loading states** with disabled form inputs during authentication
- **Form validation** for email format and required fields
- **Error handling** for various authentication scenarios
- **Automatic redirection** to `/app` dashboard after successful login

## How it Works

### Form Submission Flow

1. User enters email and password
2. Form validates input (required fields, email format)
3. Shows loading state and disables form inputs
4. Calls `AuthService.signIn(email, password)` from Supabase
5. Shows success toast and redirects to `/app` on success
6. Shows error toast with specific error message on failure

### Error Handling

The form handles various authentication errors:

- **Invalid credentials**: "Invalid email or password. Please try again."
- **Email not confirmed**: "Please check your email and confirm your account before signing in."
- **Too many requests**: "Too many failed attempts. Please try again later."
- **Generic errors**: Shows the actual error message from Supabase

### Toast Notifications

All messages are displayed using the Toaster component from `svelte-sonner`:

- **Success**: Green toast with "Successfully signed in! Redirecting..."
- **Error**: Red toast with specific error message
- **Validation**: Red toast for form validation errors

## Setup Requirements

### Environment Variables

For local development, the app uses the local Supabase instance. For production, set these environment variables:

```env
PUBLIC_SUPABASE_URL=your_supabase_project_url
PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### Local Development

1. Start Supabase locally:
   ```bash
   npm run supabase:start
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Create a test user in Supabase Studio (http://127.0.0.1:54323)

## Testing

### Manual Testing

1. Navigate to the login page
2. Try logging in with invalid credentials - should show error toast
3. Try logging in with valid credentials - should show success toast and redirect
4. Test form validation by submitting empty form
5. Test email format validation

### Test User Creation

To create a test user in Supabase Studio:

1. Open http://127.0.0.1:54323
2. Go to Authentication > Users
3. Click "Add user"
4. Enter email and password
5. Save the user

## Code Structure

### LoginForm.svelte

The main component handles:
- Form state management
- Input validation
- Authentication calls
- Loading states
- Error handling

### AuthService

Located in `src/lib/supabase/auth.js`, provides:
- `signIn(email, password)` - Authenticates user
- `getCurrentUser()` - Gets current authenticated user
- `signOut()` - Signs out user

### Dashboard Page

Located at `src/routes/app/+page.svelte`, provides:
- User information display
- Sign out functionality
- Basic dashboard layout

## Security Considerations

- Passwords are handled securely by Supabase
- No sensitive data is stored in local state
- Authentication tokens are managed by Supabase client
- Form validation prevents unnecessary API calls

## Troubleshooting

### Common Issues

1. **"Invalid login credentials"**: Check if user exists in Supabase
2. **"Email not confirmed"**: User needs to confirm email (if email confirmation is enabled)
3. **Network errors**: Check if Supabase is running locally
4. **Redirect issues**: Ensure `/app` route exists

### Debug Steps

1. Check browser console for errors
2. Verify Supabase is running: `npm run supabase:status`
3. Check environment variables are set correctly
4. Verify user exists in Supabase Studio
