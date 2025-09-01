<script lang="ts" module>
  import CalendarDays from "@lucide/svelte/icons/calendar-days";
  import UserIcon from "@lucide/svelte/icons/user";
  import ListIcon from "@lucide/svelte/icons/list";
  import MapIcon from "@lucide/svelte/icons/map";
  import Settings2Icon from "@lucide/svelte/icons/settings-2";
  import TreePalmIcon from "@lucide/svelte/icons/tree-palm";
  // This is sample data.
  const data = {
    user: {
      name: "shadcn",
      email: "m@example.com",
      avatar: "/avatars/shadcn.jpg",
    },
    
    navSchedules: [
      {
        title: "Schedules",
        url: "#",
        icon: ListIcon,
        isActive: true,
      },
      {
        title: "Rosters",
        url: "#",
        icon: CalendarDays,
      },
    ],
    navEmployees: [
      {
        name: "Employees",
        url: "#",
        icon: UserIcon,
      },
      {
        name: "Availability",
        url: "#",
        icon: TreePalmIcon,
      },
    ],
    navCostcentres: [
      {
        name: "Locations",
        url: "#",
        icon: MapIcon,
      },
      {
        name: "Roles",
        url: "#",
        icon: UserIcon,
      }
    ],
    navSettings: [
      {
        name: "Settings",
        url: "#",
        icon: Settings2Icon,
      },
    ],
  };
</script>
<script lang="ts">
  import Branding from "$lib/components/layout/Branding.svelte";  
  import NavSchedules from "./nav-schedules.svelte";  
  import NavEmployees from "./nav-employee.svelte";
  import NavCostcentres from "./nav-costcentres.svelte";
  import NavSettings from "./nav-settings.svelte";
  import NavUser from "./nav-user.svelte";
  import * as Sidebar from "$lib/components/ui/sidebar/index.js";
  import type { ComponentProps } from "svelte";
  import { ModeWatcher } from "mode-watcher";
  
  let {
    ref = $bindable(null),
    collapsible = "icon",
    ...restProps
  }: ComponentProps<typeof Sidebar.Root> = $props();
</script>
<Sidebar.Root {collapsible} {...restProps}>
  <Sidebar.Header>
    <div class="flex items-left justify-left">
      <!--  Change mode on Branding Component using mode-watcher -->
      <ModeWatcher />
      <Branding type="logo" size="lg" mode="light" />
    </div>
  </Sidebar.Header>
  <Sidebar.Content>
    <NavSchedules items={data.navSchedules} />
    <NavEmployees items={data.navEmployees.map(({ name, ...rest }) => ({
      title: name,
      ...rest
    }))} />
    <NavCostcentres items={data.navCostcentres.map(({ name, ...rest }) => ({
      title: name,
      ...rest
    }))} />
    <NavSettings items={data.navSettings.map(({ name, ...rest }) => ({
      title: name,
      ...rest
    }))} />
   
    
  </Sidebar.Content>
  
  <Sidebar.Footer>
    <NavUser user={data.user} />
  </Sidebar.Footer>
  <Sidebar.Rail />
</Sidebar.Root>