<script lang="ts">
  import Header from "$lib/components/layout/Header.svelte";
  import ModuleManager from "$lib/components/feature-flags/ModuleManager.svelte";
  import FeatureFlag from "$lib/components/feature-flags/FeatureFlag.svelte";
  import * as Tabs from "$lib/components/ui/tabs";

  // Use default tenant ID for now
  // In a real app, this would come from the user's session or organization
  const tenantId = "default-tenant";

  function handleModuleUpdate(moduleName: string, isEnabled: boolean) {
    console.log(`Module ${moduleName} ${isEnabled ? "enabled" : "disabled"}`);
    // You can add additional logic here, such as showing notifications
  }
</script>

<svelte:head>
  <title>Settings - SKDLio</title>
</svelte:head>
  <Header title="Settings" description="Manage your organization's settings and module access." textSize="h2" />

  <div class="grid gap-8">
    <!-- Module Management -->
    <Tabs.Root value="modules">
      <Tabs.List>
        <Tabs.Trigger value="modules">Feature Flags</Tabs.Trigger>
        <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="modules">
        <ModuleManager {tenantId} onUpdate={handleModuleUpdate} />
      </Tabs.Content>
      <Tabs.Content value="settings">
        <FeatureFlag module="settings" {tenantId} />
      </Tabs.Content>
    </Tabs.Root>
  </div>
