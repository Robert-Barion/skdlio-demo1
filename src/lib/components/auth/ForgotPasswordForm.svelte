<script lang="ts">
  import Branding from "$lib/components/layout/Branding.svelte";
  import { Button } from "$lib/components/ui";
  import { Input } from "$lib/components/ui";
  import { Check, X, ArrowLeft } from "lucide-svelte";
  // TODO: Fix type import when $lib/types/auth exists
  export let form: any = {};

  let email = "";
</script>

<div
  class="mt-8 sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10"
>
  <Branding type="logo" size="xl" mode="dark" />
  <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
    Reset your password
  </h2>
  <p class="mt-2 text-center text-sm text-gray-600">
    Enter your email address and we'll send you a link to reset your password
  </p>
  
  <form method="POST" action="?/forgotPassword" class="space-y-6">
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
          autocomplete="email"
          required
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

    <!-- Success Message -->
    {#if form?.success}
      <div class="rounded-md bg-green-50 p-4">
        <div class="flex">
          <Check class="h-5 w-5 text-green-400" />
          <div class="ml-3">
            <p class="text-sm text-green-800">
              {form.message || "Password reset email sent!"}
            </p>
            <p class="text-sm text-green-600 mt-1">
              Check your email for instructions to reset your password.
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
          </div>
        </div>
      </div>
    {/if}

    <!-- Submit Button and Back to Sign In Link -->
    <div class="flex items-center justify-between">
      <Button type="submit">Send reset link</Button>
      <a
        href="/"
        class="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft class="h-4 w-4 mr-1" />
        Back to sign in
      </a>
    </div>
  </form>

  
</div>
