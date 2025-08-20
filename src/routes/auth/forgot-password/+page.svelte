<script lang="ts">
  import ForgotPasswordForm from '$lib/components/auth/ForgotPasswordForm.svelte'
  // TODO: Fix type import when $lib/types/auth exists
  // import type { ActionData } from '$lib/types/auth'
  type ActionData = {
    emailError?: string;
    success?: boolean;
    error?: string;
    message?: string;
    reason?: string;
  }
  export let data: ActionData = {}
</script>

<ForgotPasswordForm form={data} />
