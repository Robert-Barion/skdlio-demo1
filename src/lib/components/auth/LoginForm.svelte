<script lang="ts">
  import Branding from "$lib/components/layout/Branding.svelte";
  import { Button } from "$lib/components/ui";
  import { Eye, EyeOff, Check, X } from "lucide-svelte";
  import { Input } from "$lib/components/ui";
  // TODO: Fix type import when $lib/types/auth exists
  export let form: any = {};

  let email = "";
  let password = "";
  let showPassword = false;
</script>

<div
  class="mt-8 sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10"
>
  <Branding type="logo" size="xl" mode="dark" />
  <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
    Sign in to your account
  </h2>
  <p class="mt-2 text-center text-sm text-gray-600">
    Welcome back! Sign in to continue managing your workforce
  </p>
  <form method="POST" action="?/signin" class="space-y-6">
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
          bind:value={email}
          class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm {form?.emailError
            ? 'border-red-300'
            : ''}"
          placeholder="Enter your email"
        />
      </div>
      {#if form?.emailError}
        <p class="mt-2 text-sm text-red-600">{form.emailError}</p>
      {/if}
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
            bind:value={password}
            class="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm {form?.passwordError
              ? 'border-red-300'
              : ''}"
            placeholder="Enter your password"
          />
        {:else}
          <Input
            id="password"
            name="password"
            type="password"
            autocomplete="current-password"
            required
            bind:value={password}
            class="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm {form?.passwordError ? 'border-red-300' : ''}"
            placeholder="Enter your password"
          />
        {/if}
        <button
          type="button"
          class="absolute inset-y-0 right-0 pr-3 flex items-center"
          onclick={() => (showPassword = !showPassword)}
        >
          {#if showPassword}
            <EyeOff class="h-5 w-5 text-gray-400" />
          {:else}
            <Eye class="h-5 w-5 text-gray-400" />
          {/if}
        </button>
      </div>
      {#if form?.passwordError}
        <p class="mt-2 text-sm text-red-600">{form.passwordError}</p>
      {/if}
    </div>

    <!-- Success Message -->
    {#if form?.success}
      <div class="rounded-md bg-green-50 p-4">
        <div class="flex">
          <Check class="h-5 w-5 text-green-400" />
          <div class="ml-3">
            <p class="text-sm text-green-800">
              {form.message || "Successfully signed in!"}
            </p>
            <p class="text-sm text-green-600 mt-1">
              Redirecting you to your dashboard...
            </p>
          </div>
        </div>
      </div>
    {/if}

    <!-- Form Error -->
    {#if form?.error}
      <div class="rounded-md bg-red-50 p-4">
        <div class="flex">
          <X class="h-5 w-5 text-red-400" />
          <div class="ml-3">
            <p class="text-sm text-red-800">{form.error}</p>
            {#if form?.reason}
              <p class="text-sm text-red-600 mt-1">{form.reason}</p>
            {/if}
            {#if form?.error === "Invalid credentials"}
              <div class="mt-3">
                <p class="text-sm text-red-700">
                  Please check your email and password and try again.
                  <a
                    href="/auth/forgot-password"
                    class="text-primary hover:text-primary/80 underline ml-1"
                    >Forgot your password?</a
                  >
                </p>
              </div>
            {/if}
          </div>
        </div>
      </div>
    {/if}

    <!-- Submit Button and Forgot Password Link -->
    <div class="flex items-center justify-between">
      <Button type="submit">Sign in</Button>
      <a
        href="/auth/forgot-password"
        class="text-sm text-primary hover:underline"
      >
        Forgot your password?
      </a>
    </div>
  </form>

  
</div>
