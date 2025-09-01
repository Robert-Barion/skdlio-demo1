<script lang="ts">
  import Branding from "$lib/components/layout/Branding.svelte";
  import { Button, Input } from "$lib/components/ui/index";
  import { Eye, EyeOff, Check, X } from "lucide-svelte";
  import { toast } from "svelte-sonner";
  import { AuthService } from "$lib/supabase/auth.client.js";
  import { goto } from "$app/navigation";
  import { invalidateAll } from "$app/navigation";

  let showPassword = false;
  let isLoading = false;

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    
    // Get form data
    const formData = new FormData(event.target as HTMLFormElement);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    // Reset loading state
    isLoading = true;
    
    try {
      // Basic validation
      if (!email || !password) {
        toast.error("Please fill in all fields");
        return;
      }

      if (!email.includes('@')) {
        toast.error("Please enter a valid email address");
        return;
      }
      
      // Attempt to sign in with Supabase
      const result = await AuthService.signIn(email, password);      
      // Show success message
      toast.success("Successfully signed in! Redirecting...");
      
      // Wait a moment for session to be established
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Invalidate all data to refresh session
      await invalidateAll();
      
      // Redirect to dashboard or app
      goto('/app');
      
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Handle specific error cases
      let errorMessage = "An error occurred during sign in";
      
      if (error.message) {
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = "Invalid email or password. Please try again.";
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = "Please check your email and confirm your account before signing in.";
        } else if (error.message.includes('Too many requests')) {
          errorMessage = "Too many failed attempts. Please try again later.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error(errorMessage);
    } finally {
      isLoading = false;
    }
  }
</script>

<div
  class="mt-8 sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-4 shadow-lg rounded-lg sm:px-10"
>
  <Branding type="logo" size="xl" mode="dark" />
  <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
    Sign in to your account
  </h2>
  <p class="mt-2 text-center text-sm text-gray-600">
    Welcome back! Sign in to continue managing your workforce
  </p>
  <form on:submit={handleSubmit} class="space-y-6">
    <!-- Email Field -->
    <div>
      <label for="email" class="block text-sm font-medium text-gray-700">
        Email address
      </label>
      <div class="mt-1">
        <Input
          id="email"
          name="email"
          type="email"
          required
          autocomplete="email"
          disabled={isLoading}
          class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          placeholder="Enter your email"
        />
      </div>
    </div>

    <!-- Password Field -->
    <div>
      <label for="password" class="block text-sm font-medium text-gray-700">
        Password
      </label>
      <div class="mt-1 relative">
        {#if showPassword}
          <Input
            id="password"
            name="password"
            type="text"
            autocomplete="current-password"
            required
            disabled={isLoading}
            class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            placeholder="Enter your password"
          />
        {:else}
          <Input
            id="password"
            name="password"
            type="password"
            autocomplete="current-password"
            required
            disabled={isLoading}
            class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            placeholder="Enter your password"
          />
        {/if}
        <Button
          type="button"
          disabled={isLoading}
          variant="ghost"
          class="absolute inset-y-0 right-0 pr-3 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          onclick={() => (showPassword = !showPassword)}
        >
          {#if showPassword}
            <EyeOff class="h-5 w-5 text-gray-400" />
          {:else}
            <Eye class="h-5 w-5 text-gray-400" />
          {/if}
        </Button>
      </div>
    </div>

    <!-- Submit Button and Forgot Password Link -->
    <div class="flex items-center justify-between">
      <Button variant="default" type="submit" disabled={isLoading}>
        {#if isLoading}
          <div class="flex items-center">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Signing in...
          </div>
        {:else}
          Sign in
        {/if}
      </Button>
      <a
        href="/auth/forgot-password"
        class="text-sm text-primary hover:underline disabled:opacity-50"
      >
        Forgot your password?
      </a>
    </div>
  </form>
</div>
