<script>
	import { Button } from '$lib/components/ui';
	import { Input } from '$lib/components/ui';
	import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '$lib/components/ui';
	import { Label } from '$lib/components/ui';
	import { 
		User, 
		Mail, 
		Lock, 
		Eye, 
		EyeOff, 
		Search, 
		Settings, 
		Home, 
		Calendar,
		Users,
		BarChart3,
		FileText,
		Bell,
		Heart,
		Star,
		Check,
		X,
		Plus,
		Minus,
		ArrowRight,
		ArrowLeft,
		Download,
		Upload,
		Trash2,
		Edit,
		Copy
	} from 'lucide-svelte';
</script>

<svelte:head>
	<title>Lucide Icons Demo</title>
</svelte:head>

<div class="container mx-auto p-8 space-y-8">
	<h1 class="text-4xl font-bold text-center mb-8">Lucide Icons with Shadcn-Svelte</h1>
	
	<!-- Basic Icons Grid -->
	<Card>
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<Star class="w-5 h-5" />
				Basic Icons
			</CardTitle>
			<CardDescription>Common icons you can use throughout your application</CardDescription>
		</CardHeader>
		<CardContent>
			<div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
				<div class="flex flex-col items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
					<User class="w-8 h-8 mb-2" />
					<span class="text-sm">User</span>
				</div>
				<div class="flex flex-col items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
					<Mail class="w-8 h-8 mb-2" />
					<span class="text-sm">Mail</span>
				</div>
				<div class="flex flex-col items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
					<Lock class="w-8 h-8 mb-2" />
					<span class="text-sm">Lock</span>
				</div>
				<div class="flex flex-col items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
					<Search class="w-8 h-8 mb-2" />
					<span class="text-sm">Search</span>
				</div>
				<div class="flex flex-col items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
					<Settings class="w-8 h-8 mb-2" />
					<span class="text-sm">Settings</span>
				</div>
				<div class="flex flex-col items-center p-4 border rounded-lg hover:bg-muted/50 transition-colors">
					<Home class="w-8 h-8 mb-2" />
					<span class="text-sm">Home</span>
				</div>
			</div>
		</CardContent>
	</Card>

	<!-- Icons with Buttons -->
	<Card>
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<Heart class="w-5 h-5" />
				Icons in Buttons
			</CardTitle>
			<CardDescription>Icons work great with shadcn-svelte Button components</CardDescription>
		</CardHeader>
		<CardContent class="space-y-4">
			<div class="flex flex-wrap gap-2">
				<Button class="flex items-center gap-2">
					<Plus class="w-4 h-4" />
					Add Item
				</Button>
				<Button variant="outline" class="flex items-center gap-2">
					<Download class="w-4 h-4" />
					Download
				</Button>
				<Button variant="destructive" class="flex items-center gap-2">
					<Trash2 class="w-4 h-4" />
					Delete
				</Button>
				<Button variant="secondary" class="flex items-center gap-2">
					<Edit class="w-4 h-4" />
					Edit
				</Button>
				<Button variant="ghost" class="flex items-center gap-2">
					<Copy class="w-4 h-4" />
					Copy
				</Button>
			</div>
		</CardContent>
	</Card>

	<!-- Icons in Forms -->
	<Card>
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<FileText class="w-5 h-5" />
				Icons in Forms
			</CardTitle>
			<CardDescription>Icons enhance form inputs and labels</CardDescription>
		</CardHeader>
		<CardContent class="space-y-4">
			<div class="space-y-2">
				<Label for="email" class="flex items-center gap-2">
					<Mail class="w-4 h-4" />
					Email Address
				</Label>
				<Input id="email" type="email" placeholder="Enter your email" />
			</div>
			<div class="space-y-2">
				<Label for="password" class="flex items-center gap-2">
					<Lock class="w-4 h-4" />
					Password
				</Label>
				<div class="relative">
					<Input id="password" type="password" placeholder="Enter your password" />
					<button type="button" class="absolute inset-y-0 right-0 pr-3 flex items-center">
						<Eye class="w-4 h-4 text-muted-foreground" />
					</button>
				</div>
			</div>
		</CardContent>
	</Card>

	<!-- Navigation Icons -->
	<Card>
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<BarChart3 class="w-5 h-5" />
				Navigation Icons
			</CardTitle>
			<CardDescription>Icons for navigation and status indicators</CardDescription>
		</CardHeader>
		<CardContent>
			<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
				<div class="flex items-center gap-2 p-3 border rounded-lg">
					<Calendar class="w-5 h-5 text-blue-500" />
					<span>Calendar</span>
				</div>
				<div class="flex items-center gap-2 p-3 border rounded-lg">
					<Users class="w-5 h-5 text-green-500" />
					<span>Team</span>
				</div>
				<div class="flex items-center gap-2 p-3 border rounded-lg">
					<Bell class="w-5 h-5 text-orange-500" />
					<span>Notifications</span>
				</div>
				<div class="flex items-center gap-2 p-3 border rounded-lg">
					<Check class="w-5 h-5 text-green-500" />
					<span>Success</span>
				</div>
			</div>
		</CardContent>
	</Card>

	<!-- Icon Sizes -->
	<Card>
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<Settings class="w-5 h-5" />
				Icon Sizes
			</CardTitle>
			<CardDescription>Different sizes for different use cases</CardDescription>
		</CardHeader>
		<CardContent>
			<div class="flex items-center gap-4">
				<Star class="w-3 h-3" />
				<Star class="w-4 h-4" />
				<Star class="w-5 h-5" />
				<Star class="w-6 h-6" />
				<Star class="w-8 h-8" />
				<Star class="w-10 h-10" />
				<Star class="w-12 h-12" />
			</div>
		</CardContent>
	</Card>
</div>
