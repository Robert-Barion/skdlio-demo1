<script lang="ts">
    // Header component which accepts a title and a description
    // also accepts a class for settings the class on the h1 tag
    // map text size to class name 
    const textSizeMap = {
        "h1": "text-3xl font-bold",
        "h2": "text-xl font-bold",
        "h3": "text-lg font-bold",
        "h4": "text-base font-bold",
    }
    
    export let title: string;
    export let description: string;
    export let textSize: keyof typeof textSizeMap = "h1";
    export let customClass: string = "";
</script>

<div class="mx-auto py-2 px-4">
    <h1 class={textSizeMap[textSize] + " " + customClass}>{title}</h1>
    <p class="mt-0 text-sm text-muted-foreground">{description}</p>
</div>