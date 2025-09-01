<script lang="ts">
  import { createEventDispatcher } from 'svelte'
  import { Button, Input, Label, Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/index'
  import { toast } from 'svelte-sonner'

  const dispatch = createEventDispatcher()

  let formData: {
    name: string
    slug: string
    ownerEmail: string
    ownerPassword: string
    ownerName: string
    plan: string
    settings: Record<string, any>
  } = {
    name: '',
    slug: '',
    ownerEmail: '',
    ownerPassword: '',
    ownerName: '',
    plan: 'starter',
    settings: {}
  }

  let isLoading = false
  let errors: Record<string, string> = {}

  // Available plans
  const plans = [
    { value: 'starter', label: 'Starter', description: 'Perfect for small teams' },
    { value: 'professional', label: 'Professional', description: 'For growing businesses' },
    { value: 'enterprise', label: 'Enterprise', description: 'For large organizations' }
  ]

  // Generate slug from name
  function generateSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  function handleNameChange(event: Event) {
    const target = event.target as HTMLInputElement;
    formData.name = target.value
    if (!formData.slug) {
      formData.slug = generateSlug(formData.name)
    }
    validateField('name')
  }

  function handleSlugChange(event: Event) {
    const target = event.target as HTMLInputElement;
    formData.slug = target.value
    validateField('slug')
  }

  function validateField(field: string) {
    errors[field] = ''
    
    switch (field) {
      case 'name':
        if (!formData.name.trim()) {
          errors.name = 'Organization name is required'
        } else if (formData.name.length < 2) {
          errors.name = 'Organization name must be at least 2 characters'
        }
        break
        
      case 'slug':
        if (!formData.slug.trim()) {
          errors.slug = 'Slug is required'
        } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
          errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens'
        } else if (formData.slug.length < 3) {
          errors.slug = 'Slug must be at least 3 characters'
        }
        break
        
      case 'ownerEmail':
        if (!formData.ownerEmail.trim()) {
          errors.ownerEmail = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.ownerEmail)) {
          errors.ownerEmail = 'Please enter a valid email address'
        }
        break
        
      case 'ownerPassword':
        if (!formData.ownerPassword) {
          errors.ownerPassword = 'Password is required'
        } else if (formData.ownerPassword.length < 8) {
          errors.ownerPassword = 'Password must be at least 8 characters'
        }
        break
        
      case 'ownerName':
        if (!formData.ownerName.trim()) {
          errors.ownerName = 'Owner name is required'
        }
        break
    }
  }

  function validateForm() {
    ['name', 'slug', 'ownerEmail', 'ownerPassword', 'ownerName'].forEach(validateField)
    return !Object.values(errors).some(error => error)
  }

  async function handleSubmit() {
    if (!validateForm()) {
      toast.error('Please fix the errors in the form')
      return
    }

    isLoading = true
    
    try {
      const response = await fetch('/api/provisioning/create-tenant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create tenant')
      }

      toast.success('Tenant created successfully!')
      dispatch('tenantCreated', result)
      
      // Reset form
      formData = {
        name: '',
        slug: '',
        ownerEmail: '',
        ownerPassword: '',
        ownerName: '',
        plan: 'starter',
        settings: {}
      }
      errors = {}

    } catch (error) {
      console.error('Tenant creation error:', error)
      toast.error((error as Error).message || 'Failed to create tenant')
    } finally {
      isLoading = false
    }
  }
</script>

<Card class="w-full max-w-2xl mx-auto">
  <CardHeader class="">
    <CardTitle class="">Provision New Tenant</CardTitle>
    <CardDescription class="">
      Create a new tenant with its own isolated environment and admin user.
    </CardDescription>
  </CardHeader>
  
  <CardContent>
    <form on:submit|preventDefault={handleSubmit} class="space-y-6">
      <!-- Organization Details -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium">Organization Details</h3>
        
        <div class="space-y-2">
          <Label for="name">Organization Name *</Label>
          <Input
            id="name"
            type="text"
            bind:value={formData.name}
            onblur={() => validateField('name')}
            oninput={handleNameChange}
            placeholder="Acme Corporation"
            class={errors.name ? 'border-red-500' : ''}
          />
          {#if errors.name}
            <p class="text-sm text-red-500">{errors.name}</p>
          {/if}
        </div>

        <div class="space-y-2">
          <Label for="slug">Slug *</Label>
          <Input
            id="slug"
            type="text"
            bind:value={formData.slug}
            onblur={() => validateField('slug')}
            oninput={handleSlugChange}
            placeholder="acme-corporation"
            class={errors.slug ? 'border-red-500' : ''}
          />
          {#if errors.slug}
            <p class="text-sm text-red-500">{errors.slug}</p>
          {/if}
          <p class="text-sm text-gray-500">
            This will be used in the URL: yourdomain.com/{formData.slug || 'tenant-slug'}
          </p>
        </div>

        <div class="space-y-2">
          <Label for="plan">Plan</Label>
          <select
            id="plan"
            bind:value={formData.plan}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {#each plans as plan}
              <option value={plan.value}>{plan.label} - {plan.description}</option>
            {/each}
          </select>
        </div>
      </div>

      <!-- Owner Account -->
      <div class="space-y-4">
        <h3 class="text-lg font-medium">Owner Account</h3>
        
        <div class="space-y-2">
          <Label for="ownerName">Owner Name *</Label>
          <Input
            id="ownerName"
            type="text"
            bind:value={formData.ownerName}
            onblur={() => validateField('ownerName')}
            placeholder="John Doe"
            class={errors.ownerName ? 'border-red-500' : ''}
          />
          {#if errors.ownerName}
            <p class="text-sm text-red-500">{errors.ownerName}</p>
          {/if}
        </div>

        <div class="space-y-2">
          <Label for="ownerEmail">Owner Email *</Label>
          <Input
            id="ownerEmail"
            type="email"
            bind:value={formData.ownerEmail}
            onblur={() => validateField('ownerEmail')}
            placeholder="john@acme.com"
            class={errors.ownerEmail ? 'border-red-500' : ''}
          />
          {#if errors.ownerEmail}
            <p class="text-sm text-red-500">{errors.ownerEmail}</p>
          {/if}
        </div>

        <div class="space-y-2">
          <Label for="ownerPassword">Owner Password *</Label>
          <Input
            id="ownerPassword"
            type="password"
            bind:value={formData.ownerPassword}
            onblur={() => validateField('ownerPassword')}
            placeholder="••••••••"
            class={errors.ownerPassword ? 'border-red-500' : ''}
          />
          {#if errors.ownerPassword}
            <p class="text-sm text-red-500">{errors.ownerPassword}</p>
          {/if}
          <p class="text-sm text-gray-500">Minimum 8 characters</p>
        </div>
      </div>

      <!-- Submit Button -->
      <div class="flex justify-end space-x-4">
        <Button
          type="button"
          variant="outline"
          onclick={() => dispatch('cancel')}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
        >
          {#if isLoading}
            Creating Tenant...
          {:else}
            Create Tenant
          {/if}
        </Button>
      </div>
    </form>
  </CardContent>
</Card>
