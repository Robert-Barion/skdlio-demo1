<script lang="ts">
  import LoginForm from '$lib/components/auth/LoginForm.svelte'
  // TODO: Fix type import when $lib/types/auth exists
  // import type { ActionData } from '$lib/types/auth'
  type ActionData = {
    emailError?: string;
    passwordError?: string;
    companyNameError?: string;
  }
  export let data: ActionData = {}
</script>

<LoginForm form={data} />